import React, { useEffect, useMemo } from 'react';
import { Plus, Trash2, CheckCircle2, ArrowLeft, Sparkles } from 'lucide-react';
import { Card, Button, ParticipantAvatar } from '../components/GlassUI';
import { calculateBillSettlement, rupeesToPaise, paiseToRupees, formatINR } from '../utils/settlementEngine';

export const StepRecordPayments = ({ bill, onChange, onBack, onNext, showToast }) => {
  const summary = useMemo(() => calculateBillSettlement(bill), [bill]);
  const grandTotalRupees = paiseToRupees(summary.grandTotalPaise);

  useEffect(() => {
    if ((!bill.payments || bill.payments.length === 0) && bill.participants.length > 0) {
      onChange({
        ...bill,
        payments: [{ id: 'pay-' + Date.now(), participantId: bill.participants[0].id, amount: grandTotalRupees }]
      });
    }
  }, []);

  const handleAddPayment = () => {
    const remainingPaise = Math.max(0, summary.grandTotalPaise - summary.totalPaidByGroupPaise);
    const unusedPayer =
      bill.participants.find((p) => !bill.payments.some((pay) => pay.participantId === p.id)) || bill.participants[0];

    onChange({
      ...bill,
      payments: [
        ...bill.payments,
        {
          id: 'pay-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          participantId: unusedPayer.id,
          amount: paiseToRupees(remainingPaise)
        }
      ]
    });
  };

  const handleUpdatePayment = (id, patch) => {
    const updated = bill.payments.map((pay) => (pay.id === id ? { ...pay, ...patch } : pay));
    onChange({ ...bill, payments: updated });
  };

  const handleRemovePayment = (id) => {
    if (bill.payments.length <= 1) {
      showToast('At least one payment entry is required.', 'error');
      return;
    }
    onChange({ ...bill, payments: bill.payments.filter((p) => p.id !== id) });
  };

  const handleFillSinglePayer = (participantId) => {
    onChange({
      ...bill,
      payments: [{ id: 'pay-' + Date.now(), participantId, amount: grandTotalRupees }]
    });
  };

  const handleCalculateSettlement = () => {
    const hasNegative = bill.payments.some((p) => Number(p.amount) < 0);
    if (hasNegative) {
      showToast('Payment amounts cannot be negative.', 'error');
      return;
    }
    if (Math.abs(summary.paymentDiscrepancyPaise) > 1) {
      showToast(
        `Total paid (${formatINR(summary.totalPaidByGroupPaise)}) must match final bill (${formatINR(
          summary.grandTotalPaise
        )}).`,
        'error'
      );
      return;
    }
    onNext();
  };

  const isBalanced = Math.abs(summary.paymentDiscrepancyPaise) <= 1;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-step-enter">
      <div className="space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-[#7DD3FC]">
          Step 4 of 5
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          Who paid at the counter?
        </h2>
        <p className="text-sm text-slate-600 dark:text-[#A1A1B5]">
          Select one person who paid the full bill, or split the payment across multiple payers.
        </p>
      </div>

      <div className="space-y-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#A1A1B5]">
          Quick Select: Paid Full {formatINR(summary.grandTotalPaise)}
        </span>
        <div className="flex flex-wrap gap-2">
          {bill.participants.map((p, idx) => {
            const isSingleFullPayer =
              bill.payments.length === 1 &&
              bill.payments[0].participantId === p.id &&
              Math.abs(rupeesToPaise(bill.payments[0].amount) - summary.grandTotalPaise) <= 1;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleFillSinglePayer(p.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer min-h-[40px] ${
                  isSingleFullPayer
                    ? 'bg-gradient-to-r from-[#A78BFA] to-[#7DD3FC] text-[#090B18] border-white/40 shadow-[0_0_18px_rgba(167,139,250,0.35)]'
                    : 'glass-surface text-slate-700 dark:text-[#F8FAFC] hover:border-violet-400/50'
                }`}
              >
                <ParticipantAvatar name={p.name} colorIndex={p.colorIndex ?? idx} size="xs" />
                <span>{p.name} paid all</span>
              </button>
            );
          })}
        </div>
      </div>

      <Card elevated className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-[#F8FAFC]">Payment Contributions</h3>
          <Button size="sm" variant="secondary" onClick={handleAddPayment}>
            <Plus className="w-3.5 h-3.5" />
            <span>Add another payer</span>
          </Button>
        </div>

        <div className="space-y-3">
          {bill.payments.map((pay) => (
            <div
              key={pay.id}
              className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-2xl bg-slate-100/60 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10"
            >
              <select
                value={pay.participantId}
                onChange={(e) => handleUpdatePayment(pay.id, { participantId: e.target.value })}
                className="glass-input flex-1 px-3.5 py-2.5 rounded-xl text-sm font-semibold"
              >
                {bill.participants.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#111426] text-white">
                    {p.name}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-40">
                  <span className="absolute left-3.5 top-2.5 text-slate-400 text-sm font-medium">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={pay.amount}
                    onChange={(e) => handleUpdatePayment(pay.id, { amount: e.target.value })}
                    className="glass-input w-full pl-8 pr-3.5 py-2.5 rounded-xl text-sm font-bold tabular-nums text-right"
                  />
                </div>

                {bill.payments.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePayment(pay.id)}
                    className="p-2 text-slate-400 hover:text-[#FDA4AF] hover:bg-rose-500/15 rounded-lg cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div
          className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-2 text-sm tabular-nums ${
            isBalanced
              ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-800 dark:text-[#6EE7B7]'
              : 'bg-rose-500/10 border-rose-400/30 text-rose-800 dark:text-[#FDA4AF]'
          }`}
        >
          <div>
            <span className="font-bold">Total Paid: {formatINR(summary.totalPaidByGroupPaise)}</span>
            <span className="mx-2 opacity-40">/</span>
            <span>Bill Total: {formatINR(summary.grandTotalPaise)}</span>
          </div>

          {isBalanced ? (
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-[#6EE7B7] text-xs">
              <CheckCircle2 className="w-4 h-4" />
              Exact Match
            </span>
          ) : (
            <span className="font-bold text-xs">
              {summary.paymentDiscrepancyPaise < 0
                ? `${formatINR(Math.abs(summary.paymentDiscrepancyPaise))} remaining`
                : `${formatINR(summary.paymentDiscrepancyPaise)} overpaid`}
            </span>
          )}
        </div>
      </Card>

      <div className="flex items-center justify-between gap-3 pt-2">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Button>
        <Button size="lg" onClick={handleCalculateSettlement}>
          <Sparkles className="w-4 h-4" />
          <span>Calculate Fair Settlement</span>
        </Button>
      </div>
    </div>
  );
};