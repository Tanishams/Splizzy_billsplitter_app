import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Card, Button } from '../components/GlassUI';
import { calculateBillSettlement, formatINR } from '../utils/settlementEngine';

export const StepTaxesAndDiscounts = ({ bill, onChange, onBack, onNext }) => {
  const taxes = bill.taxes;
  const preview = useMemo(() => calculateBillSettlement(bill), [bill]);

  const updateTaxes = (patch) => {
    onChange({
      ...bill,
      taxes: { ...taxes, ...patch }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-step-enter">
      <div className="space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-[#7DD3FC]">
          Step 3 of 5
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          Taxes, Discounts & Tip
        </h2>
        <p className="text-sm text-slate-600 dark:text-[#A1A1B5]">
          Customize GST, restaurant service charges, coupon discounts, and tips.
        </p>
      </div>

      <Card elevated className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">GST Percentage (%)</label>
            <div className="flex gap-1.5">
              {[0, 5, 12, 18].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => updateTaxes({ gstPercent: rate })}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums transition-all cursor-pointer ${
                    Number(taxes.gstPercent) === rate
                      ? 'bg-gradient-to-r from-[#A78BFA] to-[#7DD3FC] text-[#090B18] shadow-xs'
                      : 'bg-slate-200/70 dark:bg-white/[0.06] text-slate-600 dark:text-[#A1A1B5] hover:bg-white/12'
                  }`}
                >
                  {rate}%
                </button>
              ))}
            </div>
          </div>
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={taxes.gstPercent}
            onChange={(e) => updateTaxes({ gstPercent: Math.max(0, parseFloat(e.target.value) || 0) })}
            className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">Service Charge</label>
              <div className="flex rounded-lg overflow-hidden border border-slate-300/80 dark:border-white/15 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => updateTaxes({ serviceChargeType: 'percent' })}
                  className={`px-2.5 py-0.5 cursor-pointer transition-colors ${
                    taxes.serviceChargeType === 'percent'
                      ? 'bg-[#C4B5FD] text-[#090B18]'
                      : 'bg-transparent text-slate-500 dark:text-[#A1A1B5]'
                  }`}
                >
                  %
                </button>
                <button
                  type="button"
                  onClick={() => updateTaxes({ serviceChargeType: 'flat' })}
                  className={`px-2.5 py-0.5 cursor-pointer transition-colors ${
                    taxes.serviceChargeType === 'flat'
                      ? 'bg-[#C4B5FD] text-[#090B18]'
                      : 'bg-transparent text-slate-500 dark:text-[#A1A1B5]'
                  }`}
                >
                  ₹
                </button>
              </div>
            </div>
            <input
              type="number"
              min="0"
              step="0.01"
              value={taxes.serviceCharge}
              onChange={(e) => updateTaxes({ serviceCharge: Math.max(0, parseFloat(e.target.value) || 0) })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">Tip (₹)</label>
            <input
              type="number"
              min="0"
              step="1"
              value={taxes.tip}
              onChange={(e) => updateTaxes({ tip: Math.max(0, parseFloat(e.target.value) || 0) })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">Discount</label>
              <div className="flex rounded-lg overflow-hidden border border-slate-300/80 dark:border-white/15 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => updateTaxes({ discountType: 'flat' })}
                  className={`px-2.5 py-0.5 cursor-pointer transition-colors ${
                    taxes.discountType === 'flat'
                      ? 'bg-[#C4B5FD] text-[#090B18]'
                      : 'bg-transparent text-slate-500 dark:text-[#A1A1B5]'
                  }`}
                >
                  ₹
                </button>
                <button
                  type="button"
                  onClick={() => updateTaxes({ discountType: 'percent' })}
                  className={`px-2.5 py-0.5 cursor-pointer transition-colors ${
                    taxes.discountType === 'percent'
                      ? 'bg-[#C4B5FD] text-[#090B18]'
                      : 'bg-transparent text-slate-500 dark:text-[#A1A1B5]'
                  }`}
                >
                  %
                </button>
              </div>
            </div>
            <input
              type="number"
              min="0"
              step="0.01"
              value={taxes.discount}
              onChange={(e) => updateTaxes({ discount: Math.max(0, parseFloat(e.target.value) || 0) })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">
              Packaging / Delivery (₹)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={taxes.additionalCharges}
              onChange={(e) => updateTaxes({ additionalCharges: Math.max(0, parseFloat(e.target.value) || 0) })}
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200/60 dark:border-white/10 space-y-2.5">
          <label className="block text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">
            How should taxes & discounts be split?
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => updateTaxes({ distributionMode: 'proportional' })}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                taxes.distributionMode === 'proportional'
                  ? 'border-[#A78BFA]/70 bg-violet-500/[0.12] ring-1 ring-[#A78BFA]/30'
                  : 'border-slate-200/80 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] hover:border-white/25'
              }`}
            >
              <div className="font-bold text-sm text-slate-900 dark:text-[#F8FAFC]">Proportionally (Recommended)</div>
              <div className="text-xs text-slate-500 dark:text-[#A1A1B5] mt-1 leading-relaxed">
                Based on what each person ordered. Fairer when orders vary in price.
              </div>
            </button>

            <button
              type="button"
              onClick={() => updateTaxes({ distributionMode: 'equal' })}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                taxes.distributionMode === 'equal'
                  ? 'border-[#A78BFA]/70 bg-violet-500/[0.12] ring-1 ring-[#A78BFA]/30'
                  : 'border-slate-200/80 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] hover:border-white/25'
              }`}
            >
              <div className="font-bold text-sm text-slate-900 dark:text-[#F8FAFC]">Equally among all</div>
              <div className="text-xs text-slate-500 dark:text-[#A1A1B5] mt-1 leading-relaxed">
                Divides taxes, discounts, and tips evenly across everyone.
              </div>
            </button>
          </div>
        </div>
      </Card>

      <Card className="space-y-2.5 text-sm">
        <div className="flex justify-between text-slate-600 dark:text-[#A1A1B5]">
          <span>Items Subtotal</span>
          <span className="tabular-nums font-medium text-slate-900 dark:text-[#F8FAFC]">
            {formatINR(preview.itemsSubtotalPaise)}
          </span>
        </div>
        {preview.discountPaise > 0 && (
          <div className="flex justify-between text-emerald-700 dark:text-[#6EE7B7] font-semibold">
            <span>Discount Applied</span>
            <span className="tabular-nums">-{formatINR(preview.discountPaise)}</span>
          </div>
        )}
        {preview.gstPaise > 0 && (
          <div className="flex justify-between text-slate-600 dark:text-[#A1A1B5]">
            <span>GST ({taxes.gstPercent}%)</span>
            <span className="tabular-nums font-medium text-slate-900 dark:text-[#F8FAFC]">
              +{formatINR(preview.gstPaise)}
            </span>
          </div>
        )}
        {preview.serviceChargePaise > 0 && (
          <div className="flex justify-between text-slate-600 dark:text-[#A1A1B5]">
            <span>Service Charge</span>
            <span className="tabular-nums font-medium text-slate-900 dark:text-[#F8FAFC]">
              +{formatINR(preview.serviceChargePaise)}
            </span>
          </div>
        )}
        {preview.tipPaise + preview.additionalChargesPaise > 0 && (
          <div className="flex justify-between text-slate-600 dark:text-[#A1A1B5]">
            <span>Tip & Additional Charges</span>
            <span className="tabular-nums font-medium text-slate-900 dark:text-[#F8FAFC]">
              +{formatINR(preview.tipPaise + preview.additionalChargesPaise)}
            </span>
          </div>
        )}
        <div className="flex justify-between items-center pt-3 border-t border-slate-200/60 dark:border-white/10 text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
          <span>Final Payable Total</span>
          <span className="text-2xl font-extrabold bg-gradient-to-r from-[#A78BFA] to-[#7DD3FC] bg-clip-text text-transparent tabular-nums">
            {formatINR(preview.grandTotalPaise)}
          </span>
        </div>
      </Card>

      <div className="flex items-center justify-between gap-3 pt-2">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Button>
        <Button size="lg" onClick={onNext}>
          <span>Next: Record Payments</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};