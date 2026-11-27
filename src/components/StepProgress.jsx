import React from 'react';
import { Check } from 'lucide-react';

export const StepProgress = ({ currentStep, onStepClick, maxReachableStep }) => {
  const steps = [
    { num: 1, label: 'Group' },
    { num: 2, label: 'Items' },
    { num: 3, label: 'Taxes' },
    { num: 4, label: 'Payments' },
    { num: 5, label: 'Settle' }
  ];

  return (
    <div className="w-full py-2 no-print">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-4 right-4 top-4 h-[2px] bg-slate-200 dark:bg-white/10 -z-0 rounded-full" />
        <div
          className="absolute left-4 top-4 h-[2px] bg-gradient-to-r from-[#A78BFA] to-[#7DD3FC] -z-0 transition-all duration-300 ease-out rounded-full"
          style={{ width: `calc(${((currentStep - 1) / (steps.length - 1)) * 100}% - 16px)` }}
        />
        {steps.map((step) => {
          const isCompleted = currentStep > step.num;
          const isActive = currentStep === step.num;
          const isClickable = step.num <= maxReachableStep;

          return (
            <button
              key={step.num}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStepClick(step.num)}
              className={`relative z-10 flex flex-col items-center gap-1.5 group focus:outline-none ${
                isClickable ? 'cursor-pointer' : 'cursor-not-allowed'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 tabular-nums ${
                  isActive
                    ? 'bg-gradient-to-br from-[#A78BFA] to-[#7DD3FC] text-[#090B18] ring-4 ring-[#A78BFA]/25 scale-105 shadow-[0_0_20px_rgba(167,139,250,0.5)]'
                    : isCompleted
                    ? 'bg-[#A78BFA]/20 text-[#C4B5FD] border border-[#A78BFA]/50 backdrop-blur-md'
                    : 'bg-white/80 dark:bg-[#111426] border border-slate-300 dark:border-white/15 text-slate-400 dark:text-[#A1A1B5]'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4 stroke-[2.5]" /> : step.num}
              </div>
              <span
                className={`text-[11px] sm:text-xs tracking-tight transition-colors ${
                  isActive
                    ? 'text-violet-700 dark:text-[#C4B5FD] font-bold'
                    : isCompleted
                    ? 'text-slate-700 dark:text-[#F8FAFC] font-medium'
                    : 'text-slate-400 dark:text-[#A1A1B5]/70 font-medium'
                }`}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
