import React, { useState, useEffect, useRef } from 'react';
import {
  ScanLine,
  X,
  FileImage,
  Camera,
  Upload,
  Loader2,
  Eye,
  AlertCircle,
  Plus,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { Button, ParticipantAvatar } from './GlassUI';
import { extractReceiptWithGemini } from '../services/receiptScanner';
import { rupeesToPaise, formatINR } from '../utils/settlementEngine';

export const ReceiptScannerModal = ({ isOpen, onClose, participants, onConfirmVerifiedItems, showToast }) => {
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [defaultAssignIds, setDefaultAssignIds] = useState(() => participants.map((p) => p.id));
  const [applyDetectedTaxes, setApplyDetectedTaxes] = useState(true);

  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  useEffect(() => {
    setDefaultAssignIds(participants.map((p) => p.id));
  }, [participants]);

  if (!isOpen) return null;

  const resetScannerState = () => {
    setImagePreviewUrl(null);
    setIsScanning(false);
    setScanError(null);
    setExtractedData(null);
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid receipt image (JPG, PNG, WEBP).', 'error');
      return;
    }

    setScanError(null);
    setExtractedData(null);
    setIsScanning(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      setImagePreviewUrl(dataUrl);
      const base64Data = String(dataUrl).split(',')[1];

      try {
        const result = await extractReceiptWithGemini(base64Data, file.type);
        if (!result.items || result.items.length === 0) {
          setScanError('No line items could be read clearly. Try a sharper photo or add an item manually below.');
          setExtractedData({
            merchantName: result.merchantName || '',
            items: [{ id: 'ocr-manual-1', name: '', quantity: 1, unitPrice: 0, confidence: 'manual', selected: true }],
            gstPercent: result.gstPercent || 0,
            serviceChargeAmount: result.serviceChargeAmount || 0,
            tipAmount: result.tipAmount || 0,
            discountAmount: result.discountAmount || 0
          });
        } else {
          setExtractedData(result);
        }
      } catch (err) {
        setScanError(err?.message || 'Could not extract items from receipt. Please try again with better lighting.');
      } finally {
        setIsScanning(false);
      }
    };
    reader.onerror = () => {
      setIsScanning(false);
      setScanError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleUpdateExtractedItem = (id, patch) => {
    setExtractedData((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, ...patch } : it))
    }));
  };

  const handleRemoveExtractedItem = (id) => {
    setExtractedData((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id)
    }));
  };

  const handleAddBlankExtractedRow = () => {
    setExtractedData((prev) => ({
      ...prev,
      items: [
        ...(prev?.items || []),
        {
          id: 'ocr-row-' + Date.now(),
          name: '',
          quantity: 1,
          unitPrice: 0,
          confidence: 'manual',
          selected: true
        }
      ]
    }));
  };

  const toggleDefaultAssignee = (pid) => {
    setDefaultAssignIds((prev) => (prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid]));
  };

  const handleConfirmAndImport = () => {
    if (!extractedData) return;

    const selectedRows = extractedData.items.filter((it) => it.selected);
    if (selectedRows.length === 0) {
      showToast('Select at least one verified item to import.', 'error');
      return;
    }

    const invalidRow = selectedRows.find((it) => !it.name.trim() || Number(it.unitPrice) <= 0 || Number(it.quantity) < 1);
    if (invalidRow) {
      showToast('Please ensure every checked item has a valid name, quantity (≥ 1), and price (> ₹0).', 'error');
      return;
    }

    if (defaultAssignIds.length === 0) {
      showToast('Select at least one participant to assign the imported items to.', 'error');
      return;
    }

    const verifiedBillItems = selectedRows.map((it, idx) => ({
      id: 'item-' + Date.now() + '-' + idx + '-' + Math.random().toString(36).slice(2, 5),
      name: it.name.trim(),
      unitPrice: Number(it.unitPrice),
      quantity: Math.max(1, Math.round(Number(it.quantity))),
      assignedTo: [...defaultAssignIds],
      splitMethod: 'equal',
      customAmounts: {},
      customPercentages: {}
    }));

    const detectedTaxes = applyDetectedTaxes
      ? {
          gstPercent: extractedData.gstPercent,
          serviceChargeAmount: extractedData.serviceChargeAmount,
          tipAmount: extractedData.tipAmount,
          discountAmount: extractedData.discountAmount
        }
      : null;

    onConfirmVerifiedItems({
      items: verifiedBillItems,
      merchantName: extractedData.merchantName,
      detectedTaxes
    });

    resetScannerState();
    onClose();
  };

  const selectedSubtotalPaise = extractedData
    ? extractedData.items
        .filter((it) => it.selected)
        .reduce((sum, it) => sum + rupeesToPaise(it.unitPrice) * Math.max(1, Math.round(Number(it.quantity) || 1)), 0)
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#05060E]/80 backdrop-blur-xl animate-step-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scanner-modal-title"
    >
      <div className="glass-surface-elevated w-full max-w-4xl max-h-[92vh] rounded-[24px] overflow-hidden flex flex-col border-[#A78BFA]/35">
        <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex items-center justify-between gap-3 bg-white/[0.03]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#A78BFA]/25 to-[#7DD3FC]/25 border border-white/15 flex items-center justify-center text-[#7DD3FC]">
              <ScanLine className="w-5 h-5" />
            </div>
            <div>
              <h3 id="scanner-modal-title" className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-[#F8FAFC]">
                Smart Receipt Scanner
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#A1A1B5]">
                Extract items with OCR — review & verify every line before adding to Splizzy
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              resetScannerState();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close scanner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <input ref={uploadInputRef} type="file" accept="image/*" onChange={handleFileSelected} className="hidden" />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelected}
          className="hidden"
        />

        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          {!imagePreviewUrl && !isScanning && (
            <div className="border-2 border-dashed border-violet-400/35 dark:border-[#A78BFA]/30 rounded-[20px] p-8 sm:p-12 text-center bg-white/[0.02] space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#A78BFA]/20 to-[#7DD3FC]/20 border border-white/15 flex items-center justify-center mx-auto text-[#C4B5FD] shadow-[0_0_25px_rgba(167,139,250,0.25)]">
                <FileImage className="w-8 h-8" />
              </div>

              <div className="space-y-1.5 max-w-md mx-auto">
                <h4 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                  Upload or photograph a restaurant bill
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-[#A1A1B5] leading-relaxed">
                  Supports printed thermal receipts, café bills, and itemized invoices. You will review and approve all extracted prices before they enter your bill.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <Button size="lg" onClick={() => cameraInputRef.current?.click()} className="w-full sm:w-auto">
                  <Camera className="w-4 h-4" />
                  <span>Take Photo of Bill</span>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => uploadInputRef.current?.click()}
                  className="w-full sm:w-auto"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Receipt Image</span>
                </Button>
              </div>
            </div>
          )}

          {isScanning && (
            <div className="py-14 text-center space-y-4">
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-[#A78BFA]/30 animate-ping" />
                <div className="w-14 h-14 rounded-2xl bg-violet-500/20 border border-[#A78BFA]/40 flex items-center justify-center text-[#7DD3FC]">
                  <Loader2 className="w-7 h-7 animate-spin" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                  Reading receipt line items...
                </p>
                <p className="text-xs text-slate-500 dark:text-[#A1A1B5]">
                  Detecting dish names, quantities, unit prices, and GST
                </p>
              </div>
            </div>
          )}

          {!isScanning && imagePreviewUrl && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#7DD3FC] flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Original Receipt</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => uploadInputRef.current?.click()}
                    className="text-xs font-semibold text-violet-600 dark:text-[#C4B5FD] hover:underline cursor-pointer"
                  >
                    Re-upload
                  </button>
                </div>

                <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#090B18]/80 max-h-[340px] flex items-center justify-center">
                  <img
                    src={imagePreviewUrl}
                    alt="Uploaded receipt preview"
                    className="w-full h-auto max-h-[340px] object-contain"
                  />
                </div>

                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-800 dark:text-amber-200/90 leading-relaxed">
                  <strong>Human Verification Required:</strong> OCR can misread faded thermal ink. Check quantities and unit prices before importing.
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4">
                {scanError && (
                  <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-700 dark:text-[#FDA4AF] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{scanError}</span>
                  </div>
                )}

                {extractedData && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                          Extracted Line Items ({extractedData.items.filter((i) => i.selected).length} selected)
                        </h4>
                        {extractedData.merchantName && (
                          <p className="text-xs text-slate-500 dark:text-[#A1A1B5]">
                            Detected venue:{' '}
                            <strong className="text-slate-700 dark:text-[#F8FAFC]">{extractedData.merchantName}</strong>
                          </p>
                        )}
                      </div>

                      <Button size="sm" variant="secondary" onClick={handleAddBlankExtractedRow}>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Missed Row</span>
                      </Button>
                    </div>

                    <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                      {extractedData.items.map((row) => (
                        <div
                          key={row.id}
                          className={`p-2.5 rounded-xl border transition-all flex flex-wrap sm:flex-nowrap items-center gap-2 ${
                            row.selected
                              ? 'bg-white/70 dark:bg-white/[0.05] border-violet-300/60 dark:border-white/15'
                              : 'bg-slate-100/40 dark:bg-white/[0.015] border-slate-200/50 dark:border-white/5 opacity-55'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={row.selected}
                            onChange={(e) => handleUpdateExtractedItem(row.id, { selected: e.target.checked })}
                            className="w-4 h-4 rounded accent-[#A78BFA] cursor-pointer shrink-0"
                            title="Include item"
                          />

                          <input
                            type="text"
                            placeholder="Item name"
                            value={row.name}
                            onChange={(e) => handleUpdateExtractedItem(row.id, { name: e.target.value })}
                            className="glass-input flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                          />

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[11px] text-slate-400">Qty</span>
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={row.quantity}
                              onChange={(e) =>
                                handleUpdateExtractedItem(row.id, {
                                  quantity: Math.max(1, parseInt(e.target.value, 10) || 1)
                                })
                              }
                              className="glass-input w-14 px-2 py-1.5 rounded-lg text-xs font-bold text-center tabular-nums"
                            />
                          </div>

                          <div className="relative shrink-0">
                            <span className="absolute left-2 top-1.5 text-xs text-slate-400">₹</span>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={row.unitPrice}
                              onChange={(e) =>
                                handleUpdateExtractedItem(row.id, {
                                  unitPrice: Math.max(0, parseFloat(e.target.value) || 0)
                                })
                              }
                              className="glass-input w-24 pl-5 pr-2 py-1.5 rounded-lg text-xs font-bold text-right tabular-nums"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveExtractedItem(row.id)}
                            className="p-1.5 text-slate-400 hover:text-[#FDA4AF] hover:bg-rose-500/15 rounded-lg cursor-pointer"
                            title="Remove row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-[#F8FAFC]">
                          Initially assign imported items to:
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-[#A1A1B5]">
                          (You can customize per dish right after)
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {participants.map((p, idx) => {
                          const active = defaultAssignIds.includes(p.id);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => toggleDefaultAssignee(p.id)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                                active
                                  ? 'bg-gradient-to-r from-[#A78BFA] to-[#7DD3FC] text-[#090B18] border-white/40'
                                  : 'bg-white/50 dark:bg-white/[0.04] text-slate-600 dark:text-[#A1A1B5] border-white/10'
                              }`}
                            >
                              <ParticipantAvatar name={p.name} colorIndex={p.colorIndex ?? idx} size="xs" />
                              <span>{p.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {(extractedData.gstPercent > 0 ||
                      extractedData.serviceChargeAmount > 0 ||
                      extractedData.tipAmount > 0 ||
                      extractedData.discountAmount > 0) && (
                      <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-violet-500/10 border border-violet-400/25 cursor-pointer">
                        <div className="text-xs">
                          <span className="font-bold text-slate-900 dark:text-[#F8FAFC] block">
                            Import detected taxes & discounts
                          </span>
                          <span className="text-slate-600 dark:text-[#C4B5FD]">
                            {extractedData.gstPercent > 0 ? `GST ${extractedData.gstPercent}% • ` : ''}
                            {extractedData.serviceChargeAmount > 0
                              ? `Service ₹${extractedData.serviceChargeAmount} • `
                              : ''}
                            {extractedData.tipAmount > 0 ? `Tip ₹${extractedData.tipAmount} • ` : ''}
                            {extractedData.discountAmount > 0 ? `Discount ₹${extractedData.discountAmount}` : ''}
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={applyDetectedTaxes}
                          onChange={(e) => setApplyDetectedTaxes(e.target.checked)}
                          className="w-4 h-4 rounded accent-[#A78BFA]"
                        />
                      </label>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 sm:px-7 py-4 border-t border-white/10 bg-white/[0.03] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-[#A1A1B5] tabular-nums">
            {extractedData ? (
              <>
                Verified Items Subtotal:{' '}
                <strong className="text-slate-900 dark:text-[#7DD3FC] text-sm">
                  {formatINR(selectedSubtotalPaise)}
                </strong>
              </>
            ) : (
              'Nothing is added to your bill until you verify and confirm.'
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <Button
              variant="ghost"
              onClick={() => {
                resetScannerState();
                onClose();
              }}
            >
              Cancel
            </Button>
            {extractedData && !isScanning && (
              <Button onClick={handleConfirmAndImport}>
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify & Add {extractedData.items.filter((i) => i.selected).length} Items</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
