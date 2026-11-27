import { AVATAR_COLORS } from './constants';

export const rupeesToPaise = (rupees) => {
  const num = typeof rupees === 'string' ? parseFloat(rupees) : rupees;
  if (isNaN(num) || !isFinite(num)) return 0;
  return Math.round(num * 100);
};

export const paiseToRupees = (paise) => {
  return Math.round(paise) / 100;
};

export const formatINR = (paise, forceDecimals = false) => {
  const isNegative = paise < 0;
  const absPaise = Math.abs(Math.round(paise));
  const rupees = absPaise / 100;
  const hasDecimals = absPaise % 100 !== 0;

  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: forceDecimals || hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  }).format(rupees);

  return isNegative ? `-${formatted}` : formatted;
};

export const distributePaiseProportionally = (totalPaise, weights) => {
  const count = weights.length;
  if (count === 0) return [];
  if (totalPaise === 0) return new Array(count).fill(0);

  const isNegative = totalPaise < 0;
  const absTotal = Math.abs(Math.round(totalPaise));
  const totalWeight = weights.reduce((acc, w) => acc + Math.max(0, w), 0);

  if (totalWeight <= 0) {
    const equalWeights = new Array(count).fill(1);
    return distributePaiseProportionally(totalPaise, equalWeights);
  }

  const exactShares = weights.map((w) => (absTotal * Math.max(0, w)) / totalWeight);
  const flooredShares = exactShares.map((s) => Math.floor(s));
  let remainder = absTotal - flooredShares.reduce((a, b) => a + b, 0);

  const indicesByRemainder = exactShares
    .map((exact, idx) => ({ idx, rem: exact - flooredShares[idx] }))
    .sort((a, b) => b.rem - a.rem);

  for (let i = 0; i < remainder; i++) {
    flooredShares[indicesByRemainder[i % count].idx] += 1;
  }

  return flooredShares.map((val) => (isNegative ? -val : val));
};

export function calculateBillSettlement(bill) {
  const participants = bill.participants || [];
  const items = bill.items || [];
  const taxes = bill.taxes || {
    gstPercent: 5,
    serviceCharge: 0,
    serviceChargeType: 'percent',
    tip: 0,
    discount: 0,
    discountType: 'flat',
    additionalCharges: 0,
    distributionMode: 'proportional'
  };
  const payments = bill.payments || [];

  const pMap = {};
  participants.forEach((p, index) => {
    pMap[p.id] = {
      id: p.id,
      name: p.name,
      colorIndex: p.colorIndex ?? index % AVATAR_COLORS.length,
      subtotalPaise: 0,
      taxAllocationPaise: 0,
      extraChargesAllocationPaise: 0,
      discountAllocationPaise: 0,
      totalOwedPaise: 0,
      totalPaidPaise: 0,
      netBalancePaise: 0,
      itemizedDetails: []
    };
  });

  let itemsSubtotalPaise = 0;

  items.forEach((item) => {
    const unitPaise = rupeesToPaise(item.unitPrice);
    const qty = Math.max(1, Number(item.quantity) || 1);
    const lineTotalPaise = unitPaise * qty;
    itemsSubtotalPaise += lineTotalPaise;

    const assignedIds = (item.assignedTo || []).filter((id) => pMap[id]);
    if (assignedIds.length === 0) return;

    let sharesPaise = [];

    if (item.splitMethod === 'custom_amount' && item.customAmounts) {
      const rawWeights = assignedIds.map((id) => Math.max(0, rupeesToPaise(item.customAmounts[id] || 0)));
      const sumCustom = rawWeights.reduce((a, b) => a + b, 0);
      if (sumCustom === lineTotalPaise) {
        sharesPaise = rawWeights;
      } else {
        sharesPaise = distributePaiseProportionally(lineTotalPaise, rawWeights);
      }
    } else if (item.splitMethod === 'custom_percent' && item.customPercentages) {
      const rawWeights = assignedIds.map((id) => Math.max(0, Number(item.customPercentages[id]) || 0));
      sharesPaise = distributePaiseProportionally(lineTotalPaise, rawWeights);
    } else {
      const equalWeights = assignedIds.map(() => 1);
      sharesPaise = distributePaiseProportionally(lineTotalPaise, equalWeights);
    }

    assignedIds.forEach((id, idx) => {
      const share = sharesPaise[idx] || 0;
      pMap[id].subtotalPaise += share;
      pMap[id].itemizedDetails.push({
        itemId: item.id,
        itemName: item.name,
        quantity: qty,
        lineTotalPaise,
        sharePaise: share,
        sharedWithCount: assignedIds.length
      });
    });
  });

  const gstPercent = Math.max(0, Number(taxes.gstPercent) || 0);
  const serviceChargeVal = Math.max(0, Number(taxes.serviceCharge) || 0);
  const tipPaise = Math.max(0, rupeesToPaise(taxes.tip));
  const additionalChargesPaise = Math.max(0, rupeesToPaise(taxes.additionalCharges));
  const discountVal = Math.max(0, Number(taxes.discount) || 0);

  const discountPaise =
    taxes.discountType === 'percent'
      ? Math.round((itemsSubtotalPaise * discountVal) / 100)
      : rupeesToPaise(discountVal);

  const discountedSubtotalPaise = Math.max(0, itemsSubtotalPaise - discountPaise);

  const serviceChargePaise =
    taxes.serviceChargeType === 'percent'
      ? Math.round((discountedSubtotalPaise * serviceChargeVal) / 100)
      : rupeesToPaise(serviceChargeVal);

  const gstPaise = Math.round((discountedSubtotalPaise * gstPercent) / 100);

  const totalTaxAndChargesPaise = gstPaise + serviceChargePaise + tipPaise + additionalChargesPaise;
  const grandTotalPaise = Math.max(0, itemsSubtotalPaise - discountPaise + totalTaxAndChargesPaise);

  const participantList = participants.map((p) => pMap[p.id]);
  const weights =
    taxes.distributionMode === 'equal'
      ? participantList.map(() => 1)
      : participantList.map((p) => p.subtotalPaise);

  const allocatedGst = distributePaiseProportionally(gstPaise, weights);
  const allocatedService = distributePaiseProportionally(serviceChargePaise, weights);
  const allocatedTipAndExtra = distributePaiseProportionally(tipPaise + additionalChargesPaise, weights);
  const allocatedDiscount = distributePaiseProportionally(discountPaise, weights);

  participantList.forEach((p, idx) => {
    p.taxAllocationPaise = allocatedGst[idx] + allocatedService[idx];
    p.extraChargesAllocationPaise = allocatedTipAndExtra[idx];
    p.discountAllocationPaise = allocatedDiscount[idx];
    p.totalOwedPaise = Math.max(
      0,
      p.subtotalPaise - p.discountAllocationPaise + p.taxAllocationPaise + p.extraChargesAllocationPaise
    );
  });

  const sumOwed = participantList.reduce((acc, p) => acc + p.totalOwedPaise, 0);
  const reconciliationDiff = grandTotalPaise - sumOwed;
  if (reconciliationDiff !== 0 && participantList.length > 0) {
    const sortedBySub = [...participantList].sort((a, b) => b.subtotalPaise - a.subtotalPaise);
    sortedBySub[0].totalOwedPaise = Math.max(0, sortedBySub[0].totalOwedPaise + reconciliationDiff);
  }

  let totalPaidByGroupPaise = 0;
  payments.forEach((pay) => {
    if (pMap[pay.participantId]) {
      const paidPaise = Math.max(0, rupeesToPaise(pay.amount));
      pMap[pay.participantId].totalPaidPaise += paidPaise;
      totalPaidByGroupPaise += paidPaise;
    }
  });

  participantList.forEach((p) => {
    p.netBalancePaise = p.totalPaidPaise - p.totalOwedPaise;
  });

  const debtors = [];
  const creditors = [];

  participantList.forEach((p) => {
    if (p.netBalancePaise < 0) {
      debtors.push({ id: p.id, name: p.name, amountPaise: Math.abs(p.netBalancePaise), colorIndex: p.colorIndex });
    } else if (p.netBalancePaise > 0) {
      creditors.push({ id: p.id, name: p.name, amountPaise: p.netBalancePaise, colorIndex: p.colorIndex });
    }
  });

  debtors.sort((a, b) => b.amountPaise - a.amountPaise);
  creditors.sort((a, b) => b.amountPaise - a.amountPaise);

  const transfers = [];
  let dIdx = 0;
  let cIdx = 0;

  while (dIdx < debtors.length && cIdx < creditors.length) {
    const debtor = debtors[dIdx];
    const creditor = creditors[cIdx];
    const settleAmount = Math.min(debtor.amountPaise, creditor.amountPaise);

    if (settleAmount > 0) {
      transfers.push({
        fromId: debtor.id,
        fromName: debtor.name,
        fromColorIndex: debtor.colorIndex,
        toId: creditor.id,
        toName: creditor.name,
        toColorIndex: creditor.colorIndex,
        amountPaise: settleAmount
      });
    }

    debtor.amountPaise -= settleAmount;
    creditor.amountPaise -= settleAmount;

    if (debtor.amountPaise === 0) dIdx++;
    if (creditor.amountPaise === 0) cIdx++;
  }

  return {
    itemsSubtotalPaise,
    discountPaise,
    gstPaise,
    serviceChargePaise,
    tipPaise,
    additionalChargesPaise,
    grandTotalPaise,
    totalPaidByGroupPaise,
    paymentDiscrepancyPaise: totalPaidByGroupPaise - grandTotalPaise,
    breakdown: participantList,
    transfers
  };
}