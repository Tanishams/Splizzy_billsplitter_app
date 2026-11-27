import React, { useState } from 'react';
import {
  Sparkles,
  Receipt,
  ArrowRight,
  ShieldCheck,
  Camera,
  Smartphone,
  History,
  Trash2,
  ArrowUpRight,
  ScanLine,
  Divide,
  Percent,
  Wallet,
  Calculator,
  Zap,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { Card, Button, ParticipantAvatar } from './GlassUI';
import { calculateBillSettlement, formatINR } from '../utils/settlementEngine';

export const LandingPage = ({ onStartNew, onLoadDemo, savedBills, onOpenSavedBill, onDeleteSavedBill }) => {
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: 'Do my friends need to download an app or create an account?',
      a: 'No. Zero logins, zero sign-ups, and zero app installs. Scan or enter the bill in seconds and share a formatted summary directly on WhatsApp.'
    },
    {
      q: 'How does Splizzy handle GST, service charge, and discounts?',
      a: 'Enter GST percentages, service charges, tips, and flat or percentage discounts. Splizzy allocates them proportionally to what each person ordered (or equally if you prefer) using exact integer paise math so nothing gets lost to rounding.'
    },
    {
      q: 'What if multiple people paid different parts of the restaurant bill?',
      a: 'In Step 4, record multiple payers and exact amounts paid. Splizzy compares what each person paid against what they actually owe, then minimizes the number of UPI transfers needed.'
    },
    {
      q: 'Where is my expense data stored?',
      a: '100% locally in your browser using LocalStorage. Your financial details never touch an external server.'
    }
  ];

  return (
    <div className="space-y-20 sm:space-y-28 pb-12 animate-step-enter">
      <section className="relative pt-4 sm:pt-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-surface border-[#A78BFA]/30 text-xs font-semibold text-violet-700 dark:text-[#C4B5FD]">
              <Sparkles className="w-3.5 h-3.5 text-[#7DD3FC]" />
              <span>AI Receipt OCR • Zero Login • Exact Paise Precision</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] leading-[1.08] text-slate-900 dark:text-[#F8FAFC]">
              Split smarter.{' '}
              <span className="bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-[#7DD3FC] bg-clip-text text-transparent">
                Stress less.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-[#A1A1B5] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Good times should never end with awkward calculations. Scan receipts, split shared dishes, factor in GST & discounts, and settle up in seconds.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Button size="lg" onClick={onStartNew} className="w-full sm:w-auto px-7">
                <Receipt className="w-4 h-4" />
                <span>Split a bill</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={onLoadDemo} className="w-full sm:w-auto">
                <Sparkles className="w-4 h-4 text-[#7DD3FC]" />
                <span>Try Live Sample Bill</span>
              </Button>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-[#A1A1B5]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#6EE7B7]" />
                No login required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-[#7DD3FC]" />
                Smart Receipt Scanner
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-[#C4B5FD]" />
                1-tap WhatsApp summary
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <Card elevated className="relative overflow-hidden border-[#A78BFA]/30 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-white/10 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-[#7DD3FC]">
                    Live Settlement Preview
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                    Friday Night Truffles Dinner
                  </h3>
                </div>
                <div className="flex -space-x-2">
                  {['Aarav', 'Diya', 'Rohan', 'Meera'].map((name, i) => (
                    <ParticipantAvatar
                      key={name}
                      name={name}
                      colorIndex={i}
                      size="sm"
                      className="ring-2 ring-[#090B18]"
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/50 dark:bg-white/[0.04] border border-white/10">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-[#F8FAFC] block">
                      Truffle Mushroom Risotto
                    </span>
                    <span className="text-xs text-slate-500 dark:text-[#A1A1B5]">Shared by Aarav & Diya</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-[#F8FAFC] tabular-nums">₹580</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/50 dark:bg-white/[0.04] border border-white/10">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-[#F8FAFC] block">
                      Peri-Peri Fries & Nachos
                    </span>
                    <span className="text-xs text-slate-500 dark:text-[#A1A1B5]">Split equally (4 people)</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-[#F8FAFC] tabular-nums">₹440</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-violet-500/10 border border-violet-400/25 space-y-2">
                <div className="flex justify-between text-xs text-slate-600 dark:text-[#C4B5FD]">
                  <span>GST (5%) + Service Charge - ₹200 Discount</span>
                  <span className="font-bold tabular-nums">Total: ₹2,124</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800 dark:text-[#F8FAFC]">Diya → Aarav</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-[#6EE7B7] tabular-nums">
                    Pays ₹431
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {savedBills.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-violet-600 dark:text-[#7DD3FC]" />
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
                Recent Splits ({savedBills.length})
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-[#A1A1B5]">Saved locally in your browser</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedBills.map((sb) => {
              const calc = calculateBillSettlement(sb);
              return (
                <Card
                  key={sb.id}
                  padding="p-4 sm:p-5"
                  className="hover:border-violet-400/45 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-[#F8FAFC] truncate">
                        {sb.groupName || 'Untitled Split'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedBill(sb.id)}
                        className="text-slate-400 hover:text-[#FDA4AF] p-1 rounded-lg transition-colors cursor-pointer"
                        title="Delete saved split"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-[#A1A1B5]">
                      {sb.participants?.length || 0} people • {sb.items?.length || 0} items
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 dark:border-white/10">
                    <span className="font-extrabold text-base text-slate-900 dark:text-[#7DD3FC] tabular-nums">
                      {formatINR(calc.grandTotalPaise)}
                    </span>
                    <Button size="sm" variant="secondary" onClick={() => onOpenSavedBill(sb)}>
                      <span>Open</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      <section id="how-it-works" className="space-y-8 scroll-mt-24">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-[#7DD3FC]">
            How Splizzy Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            From messy restaurant receipt to settled UPI in 60 seconds
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { step: '01', title: 'Add Your Group', desc: 'Enter names for friends, roommates, or travel buddies—no sign-up needed.' },
            { step: '02', title: 'Scan or Add Items', desc: 'Snap a photo of your bill with Smart OCR or assign dishes manually.' },
            { step: '03', title: 'Apply GST & Discounts', desc: 'Proportional or equal allocation for GST, service charges, tips & coupons.' },
            { step: '04', title: 'Share & Settle', desc: 'Get minimum payment transfers and send a clean breakdown on WhatsApp.' }
          ].map((item) => (
            <Card key={item.step} className="space-y-3">
              <span className="inline-block text-xs font-extrabold px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-700 dark:text-[#C4B5FD] border border-violet-400/25 tabular-nums">
                STEP {item.step}
              </span>
              <h3 className="font-bold text-base text-slate-900 dark:text-[#F8FAFC]">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A1A1B5] leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="features" className="space-y-8 scroll-mt-24">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-[#7DD3FC]">
            Built For Real Bills
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            Every edge case handled automatically
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: ScanLine,
              title: 'Smart Receipt Scanner',
              desc: 'Upload or photograph a restaurant bill to extract items and prices—always reviewed by you before saving.'
            },
            {
              icon: Divide,
              title: 'Shared & Custom Splits',
              desc: 'Split starters across 4 people, main courses between 2, or use custom rupee amounts and percentages.'
            },
            {
              icon: Percent,
              title: 'Proportional GST & Discounts',
              desc: 'Someone ordered only a ₹120 lime soda? They only pay tax on ₹120—not on someone else’s steak.'
            },
            {
              icon: Wallet,
              title: 'Multi-Payer Support',
              desc: 'Two friends split the counter payment on different cards? Splizzy reconciles who owes whom.'
            },
            {
              icon: Calculator,
              title: 'Zero Rounding Drift',
              desc: 'All calculations run in exact integer paise so every rupee reconciles to the last paisa.'
            },
            {
              icon: Zap,
              title: 'Minimum Transfer Engine',
              desc: 'Smart debt-simplification reduces 10 messy repayments down to 2 or 3 direct transfers.'
            }
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <Card key={feat.title} className="space-y-3 hover:border-[#A78BFA]/40 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A78BFA]/20 to-[#7DD3FC]/20 border border-white/15 flex items-center justify-center text-violet-700 dark:text-[#7DD3FC]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-[#F8FAFC]">{feat.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A1A1B5] leading-relaxed">{feat.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Card key={idx} padding="p-0" className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-slate-900 dark:text-[#F8FAFC] text-sm sm:text-base cursor-pointer hover:bg-white/[0.04] transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-violet-600 dark:text-[#7DD3FC] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 text-sm text-slate-600 dark:text-[#A1A1B5] leading-relaxed border-t border-slate-200/60 dark:border-white/10 pt-3.5">
                    {faq.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};
