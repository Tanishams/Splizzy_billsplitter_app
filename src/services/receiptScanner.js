export async function extractReceiptWithGemini(base64Data, mimeType) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('Missing VITE_GEMINI_API_KEY in your .env file.');
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const prompt = `Analyze this restaurant receipt or bill image carefully. Extract every purchased food/drink line item with its name, quantity, and unit price (price per single unit, NOT the multiplied line total if quantity > 1). Also extract any GST percentage, service charge, tip, or discount if clearly shown on the receipt. Return clean JSON matching the schema. Do not include subtotal, total, or tax lines as food items.`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType || 'image/jpeg',
              data: base64Data
            }
          }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          merchantName: { type: 'STRING' },
          items: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                name: { type: 'STRING' },
                quantity: { type: 'NUMBER' },
                unitPrice: { type: 'NUMBER' },
                confidence: { type: 'STRING' }
              },
              required: ['name', 'quantity', 'unitPrice']
            }
          },
          gstPercent: { type: 'NUMBER' },
          serviceChargeAmount: { type: 'NUMBER' },
          tipAmount: { type: 'NUMBER' },
          discountAmount: { type: 'NUMBER' }
        },
        required: ['items']
      }
    }
  };

  let lastError = null;
  const delays = [1000, 2000, 4000];

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`OCR service status ${response.status}`);
      }

      const result = await response.json();
      const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error('No readable items detected in receipt.');
      }

      const parsed = JSON.parse(rawText);
      return {
        merchantName: parsed.merchantName || '',
        items: Array.isArray(parsed.items)
          ? parsed.items.map((it, idx) => ({
              id: 'ocr-' + Date.now() + '-' + idx,
              name: String(it.name || '').trim(),
              quantity: Math.max(1, Math.round(Number(it.quantity) || 1)),
              unitPrice: Math.max(0, Number(it.unitPrice) || 0),
              confidence: it.confidence || 'high',
              selected: true
            }))
          : [],
        gstPercent: Math.max(0, Number(parsed.gstPercent) || 0),
        serviceChargeAmount: Math.max(0, Number(parsed.serviceChargeAmount) || 0),
        tipAmount: Math.max(0, Number(parsed.tipAmount) || 0),
        discountAmount: Math.max(0, Number(parsed.discountAmount) || 0)
      };
    } catch (err) {
      lastError = err;
      if (attempt < delays.length) {
        await new Promise((res) => setTimeout(res, delays[attempt]));
      }
    }
  }

  throw lastError || new Error('Failed to scan receipt.');
}