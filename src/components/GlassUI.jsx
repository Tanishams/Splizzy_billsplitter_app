import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export const AmbientBackgroundOrbs = () => (
  <div className="ambient-orbs fixed inset-0 overflow-hidden pointer-events-none z-0">
    <div
      className="animate-orb-1 absolute -top-36 -left-24 w-[520px] h-[520px] rounded-full opacity-35 dark:opacity-30 blur-[120px]"
      style={{ background: 'radial-gradient(circle, #A78BFA 0%, rgba(124, 58, 237, 0.1) 70%, transparent 100%)' }}
    />
    <div
      className="animate-orb-2 absolute top-16 -right-32 w-[480px] h-[480px] rounded-full opacity-30 dark:opacity-25 blur-[130px]"
      style={{ background: 'radial-gradient(circle, #7DD3FC 0%, rgba(14, 165, 233, 0.08) 70%, transparent 100%)' }}
    />
    <div
      className="absolute -bottom-48 left-1/3 w-[600px] h-[420px] rounded-full opacity-20 dark:opacity-25 blur-[140px]"
      style={{ background: 'radial-gradient(circle, #C4B5FD 0%, rgba(67, 56, 202, 0.15) 70%, transparent 100%)' }}
    />
  </div>
);

export const ParticipantAvatar = ({ name, colorIndex = 0, size = 'md', className = '' }) => {
  const color = AVATAR_COLORS[colorIndex % AVATAR_COLORS.length];
  const initials = (name || '?')
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px] tracking-tight',
    sm: 'w-8 h-8 text-xs tracking-tight',
    md: 'w-10 h-10 text-sm tracking-tight',
    lg: 'w-12 h-12 text-base tracking-tight'
  };

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full font-bold shrink-0 select-none shadow-md ring-1 ring-white/25 ${color.bg} ${color.text} ${sizeClasses[size]} ${className}`}
      title={name}
    >
      {initials || '?'}
    </div>
  );
};

export const Card = ({ children, className = '', padding = 'p-5 sm:p-7', elevated = false }) => (
  <div
    className={`${
      elevated ? 'glass-surface-elevated' : 'glass-surface'
    } rounded-[20px] transition-all duration-200 ${padding} ${className}`}
  >
    {children}
  </div>
);

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  onClick,
  type = 'button',
  title
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold tracking-[-0.01em] rounded-xl transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090B18] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] cursor-pointer select-none';

  const variants = {
    primary: 'btn-glow-primary font-bold',
    secondary:
      'bg-white/10 hover:bg-white/15 text-slate-900 dark:text-[#F8FAFC] border border-white/15 backdrop-blur-md shadow-xs',
    outline:
      'border border-slate-300/80 dark:border-white/14 bg-white/60 dark:bg-white/[0.04] hover:bg-white/90 dark:hover:bg-white/[0.09] hover:border-violet-400/50 text-slate-800 dark:text-[#F8FAFC] backdrop-blur-md',
    ghost:
      'text-slate-600 dark:text-[#A1A1B5] hover:bg-slate-200/50 dark:hover:bg-white/[0.07] hover:text-slate-950 dark:hover:text-[#F8FAFC]',
    danger:
      'bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-[#FDA4AF] border border-rose-500/25'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs min-h-[34px]',
    md: 'px-4 py-2.5 text-sm min-h-[42px]',
    lg: 'px-6 py-3.5 text-sm sm:text-base min-h-[48px]'
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      title={title}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
};

export const Toast = ({ toast, onDismiss }) => {
  if (!toast) return null;
  const isError = toast.type === 'error';
  return (
    <div className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-sm animate-toast-in no-print">
      <div
        className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-2xl border backdrop-blur-2xl text-sm font-medium ${
          isError
            ? 'bg-rose-950/90 border-rose-500/40 text-rose-100'
            : 'bg-[#111426]/95 border-[#A78BFA]/40 text-[#F8FAFC]'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 text-[#FDA4AF] shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
        )}
        <span className="flex-1 leading-snug">{toast.message}</span>
        <button
          onClick={onDismiss}
          className="text-[#A1A1B5] hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};