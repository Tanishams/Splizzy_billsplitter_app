import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Share2,
  Copy,
  ExternalLink,
  Printer,
  CopyPlus,
  Award,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  Edit3,
  Plus
} from 'lucide-react';
import { Card, Button, ParticipantAvatar } from '../components/GlassUI';
import { calculateBillSettlement, formatINR } from '../utils/settlementEngine';

export const StepResultsDashboard = ({ bill, onEditStep, onStartNew, onDuplicateBill, showToast }) => {
  const result = useMemo(() => calculateBillSettlement(bill), [bill]);
  const [expandedPersonId, setExpandedPersonId] = useState(null);

  const shareText = useMemo(() => {
    const title = (bill.groupName || 'Group Split').toUpperCase();
    const lines = [
      `🧾 *SPLIZZY – ${title}*`,
      `Total Bill: *${formatINR(result.grandTotalPaise)}*`,
      ``,
      `*Individual Breakdown:*`,
      ...result.breakdown.map((p) => `• ${p.name}: ${formatINR(p.totalOwedPaise)}`),
      ``,
      `*Who Pays Whom (Minimum Transfers):*`
    ];

    if (result.transfers.length === 0) {
      lines.push(`Everyone is already settled up! 🎉`);
    } else {
      result.transfers.forEach((t) => {
        lines.push(`• ${t.fromName} → ${t.toName}: *${formatINR(t.amountPaise)}*`);
      });
    }

    lines.push(``, `All sorted! Good times. Fair bills.`);
    return lines.join('\n');
  }, [bill, result]);

  const handleWhatsAppShare = () => {
    const encoded = encodeURIComponent(shareText);
    window.open(`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Settlement summary copied to clipboard!');
    } catch {
      showToast('Unable to copy automatically. Please select and copy text.', 'error');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Splizzy – ${bill.groupName}`,
          text: shareText
        });
      } catch {
        // User cancelled native share sheet
      }
    } else {
      handleCopySummary();
    }
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 animate-step-enter">
      <div className="glass-surface-elevated relative overflow-hidden p-6 sm:p-8 rounded-[24px] border-[#A78BFA]/30">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#A78BFA]/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-56 h-56 rounded-full bg-[#7DD3FC]/15 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-[#6EE7B7] text-xs font-bold uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>Settlement Ready</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
              {bill.groupName || 'Expense Settlement'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-[#A1A1B5]">
              {bill.participants.length} participants • {bill.items.length} items • Reconciled to exact paisa
            </p>
          </div>

          <div className="bg-white/70 dark:bg-[#090B18]/65 backdrop-blur-xl px-5 py-4 rounded-2xl border border-violet-300/60 dark:border-white/15 text-left md:text-right shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-[#7DD3FC] block">
              Grand Total
            </span>
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums bg-gradient-to-r from-[#A78BFA] to-[#7DD3FC] bg-clip-text text-transparent">
              {formatINR(result.grandTotalPaise)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 no-print">
        <Button onClick={handleWhatsAppShare}>
          <Share2 className="w-4 h-4" />
          <span>Share on WhatsApp</span>
        </Button>

        <Button variant="outline" onClick={handleCopySummary}>
          <Copy className="w-4 h-4" />
          <span>Copy Summary</span>
        </Button>

        {typeof navigator !== 'undefined' && navigator.share && (
          <Button variant="outline" onClick={handleNativeShare}>
            <ExternalLink className="w-4 h-4" />
            <span>Share</span>
          </Button>
        )}

        <Button variant="outline" onClick={handlePrintPDF}>
          <Printer className="w-4 h-4" />
          <span>Export PDF</span>
        </Button>

        <Button variant="ghost" onClick={onDuplicateBill}>
          <CopyPlus className="w-4 h-4" />
          <span>Duplicate Split</span>
        </Button>
      </div>

      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            Who Owes Whom ({result.transfers.length} {result.transfers.length === 1 ? 'transfer' : 'transfers'})
          </h3>
          <span className="text-xs font-medium text-slate-500 dark:text-[#A1A1B5]">Optimized minimum payments</span>
        </div>

        {result.transfers.length === 0 ? (
          <Card className="text-center py-9 border-emerald-400/30">
            <Award className="w-9 h-9 text-emerald-600 dark:text-[#6EE7B7] mx-auto mb-2.5" />
            <p className="font-bold text-slate-900 dark:text-[#F8FAFC]">Everyone is already settled up!</p>
            <p className="text-xs text-slate-500 dark:text-[#A1A1B5] mt-1">
              Each participant paid their exact share of the bill.
            </p>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3.5">
            {result.transfers.map((t, idx) => (
              <Card
                key={idx}
                padding="p-4 sm:p-5"
                className="border-violet-300/60 dark:border-[#A78BFA]/25 flex items-center justify-between gap-3 hover:border-[#7DD3FC]/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ParticipantAvatar name={t.fromName} colorIndex={t.fromColorIndex} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-[#F8FAFC] truncate">
                      <span className="truncate">{t.fromName}</span>
                      <ArrowRight className="w-4 h-4 text-violet-600 dark:text-[#7DD3FC] shrink-0" />
                      <span className="truncate">{t.toName}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-[#A1A1B5] mt-0.5">Pays via UPI / Cash</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="inline-block px-3.5 py-1.5 rounded-xl bg-violet-500/15 text-violet-800 dark:text-[#C4B5FD] font-extrabold text-base tabular-nums border border-violet-400/30">
                    {formatINR(t.amountPaise)}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            Individual Expense Breakdown
          </h3>
          <span className="text-xs font-medium text-slate-500 dark:text-[#A1A1B5] no-print">
            Tap a person to inspect items
          </span>
        </div>

        <div className="space-y-3">
          {result.breakdown.map((person) => {
            const isExpanded = expandedPersonId === person.id;
            const net = person.netBalancePaise;

            return (
              <Card key={person.id} padding="p-0" className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedPersonId(isExpanded ? null : person.id)}
                  className="w-full p-4 sm:p-5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <ParticipantAvatar name={person.name} colorIndex={person.colorIndex} size="md" />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-[#F8FAFC] text-base flex items-center gap-2">
                        <span>{person.name}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-violet-600 dark:text-[#7DD3FC] no-print" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 no-print" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-[#A1A1B5] mt-0.5 tabular-nums">
                        Fair Share:{' '}
                        <strong className="text-slate-800 dark:text-[#F8FAFC]">
                          {formatINR(person.totalOwedPaise)}
                        </strong>
                        {' • '}
                        Paid:{' '}
                        <strong className="text-slate-800 dark:text-[#F8FAFC]">
                          {formatINR(person.totalPaidPaise)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-200/60 dark:border-white/10 tabular-nums">
                    {net > 0 ? (
                      <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-[#6EE7B7] border border-emerald-400/25">
                        Gets back {formatINR(net)}
                      </span>
                    ) : net < 0 ? (
                      <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-700 dark:text-[#FDA4AF] border border-rose-400/25">
                        Owes {formatINR(Math.abs(net))}
                      </span>
                    ) : (
                      <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-[#A1A1B5]">
                        Settled (₹0)
                      </span>
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-slate-200/60 dark:border-white/10 bg-slate-100/50 dark:bg-[#090B18]/50 space-y-2.5 text-xs">
                    <p className="font-bold uppercase tracking-wider text-slate-400 dark:text-[#7DD3FC] mb-2">
                      Itemized Share for {person.name}
                    </p>
                    {person.itemizedDetails.length === 0 ? (
                      <p className="text-slate-500 dark:text-[#A1A1B5] italic">No individual items assigned.</p>
                    ) : (
                      person.itemizedDetails.map((det, idx) => (
                        <div key={idx} className="flex justify-between text-slate-700 dark:text-[#F8FAFC]/90">
                          <span>
                            {det.itemName} {det.quantity > 1 ? `(x${det.quantity})` : ''}{' '}
                            {det.sharedWithCount > 1 ? `(1/${det.sharedWithCount} share)` : ''}
                          </span>
                          <span className="font-semibold tabular-nums">{formatINR(det.sharePaise)}</span>
                        </div>
                      ))
                    )}

                    <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/10 space-y-1.5 text-slate-500 dark:text-[#A1A1B5] tabular-nums">
                      <div className="flex justify-between">
                        <span>Food & Drink Subtotal</span>
                        <span>{formatINR(person.subtotalPaise)}</span>
                      </div>
                      {person.discountAllocationPaise > 0 && (
                        <div className="flex justify-between text-emerald-700 dark:text-[#6EE7B7] font-medium">
                          <span>Discount Share</span>
                          <span>-{formatINR(person.discountAllocationPaise)}</span>
                        </div>
                      )}
                      {person.taxAllocationPaise > 0 && (
                        <div className="flex justify-between">
                          <span>GST & Service Charge Share</span>
                          <span>+{formatINR(person.taxAllocationPaise)}</span>
                        </div>
                      )}
                      {person.extraChargesAllocationPaise > 0 && (
                        <div className="flex justify-between">
                          <span>Tip & Other Charges Share</span>
                          <span>+{formatINR(person.extraChargesAllocationPaise)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-slate-900 dark:text-[#F8FAFC] pt-1.5 border-t border-slate-200/60 dark:border-white/10">
                        <span>Total Fair Share</span>
                        <span>{formatINR(person.totalOwedPaise)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="space-y-2.5 text-sm tabular-nums">
        <h4 className="font-bold text-slate-900 dark:text-[#F8FAFC] mb-2">Receipt Summary</h4>
        <div className="flex justify-between text-slate-600 dark:text-[#A1A1B5]">
          <span>Items Subtotal</span>
          <span>{formatINR(result.itemsSubtotalPaise)}</span>
        </div>
        {result.discountPaise > 0 && (
          <div className="flex justify-between text-emerald-700 dark:text-[#6EE7B7] font-medium">
            <span>Discount</span>
            <span>-{formatINR(result.discountPaise)}</span>
          </div>
        )}
        {result.gstPaise > 0 && (
          <div className="flex justify-between text-slate-600 dark:text-[#A1A1B5]">
            <span>GST ({bill.taxes.gstPercent}%)</span>
            <span>+{formatINR(result.gstPaise)}</span>
          </div>
        )}
        {result.serviceChargePaise > 0 && (
          <div className="flex justify-between text-slate-600 dark:text-[#A1A1B5]">
            <span>Service Charge</span>
            <span>+{formatINR(result.serviceChargePaise)}</span>
          </div>
        )}
        {result.tipPaise + result.additionalChargesPaise > 0 && (
          <div className="flex justify-between text-slate-600 dark:text-[#A1A1B5]">
            <span>Tip & Additional Charges</span>
            <span>+{formatINR(result.tipPaise + result.additionalChargesPaise)}</span>
          </div>
        )}
        <div className="flex justify-between font-extrabold text-slate-900 dark:text-[#F8FAFC] pt-2.5 border-t border-slate-200/60 dark:border-white/10 text-base">
          <span>Total Reconciled Bill</span>
          <span>{formatINR(result.grandTotalPaise)}</span>
        </div>
      </Card>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-200/60 dark:border-white/10 no-print">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => onEditStep(2)}>
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Items</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => onEditStep(3)}>
            <span>Edit Taxes</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => onEditStep(4)}>
            <span>Edit Payments</span>
          </Button>
        </div>

        <Button size="lg" onClick={onStartNew}>
          <Plus className="w-4 h-4" />
          <span>Start a New Split</span>
        </Button>
      </div>
    </div>
  );
};