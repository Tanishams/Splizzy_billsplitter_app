import React from 'react';

export const SplizzyLogo = ({ size = 'md', showWordmark = true }) => {
  const dims = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-10 h-10';
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${dims} shrink-0 drop-shadow-[0_0_14px_rgba(167,139,250,0.45)]`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="splizzyLeftRing" x1="4" y1="6" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="splizzyRightRing" x1="26" y1="6" x2="60" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.96" />
            <stop offset="50%" stopColor="#7DD3FC" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="splizzyOverlap" x1="24" y1="10" x2="40" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <circle cx="22" cy="22" r="15.5" stroke="url(#splizzyLeftRing)" strokeWidth="6.2" />
        <circle cx="42" cy="22" r="15.5" stroke="url(#splizzyRightRing)" strokeWidth="6.2" />
        <path
          d="M32 9.4C28.4 12.6 26.5 17.1 26.5 22C26.5 26.9 28.4 31.4 32 34.6C35.6 31.4 37.5 26.9 37.5 22C37.5 17.1 35.6 12.6 32 9.4Z"
          stroke="url(#splizzyOverlap)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark && (
        <div>
          <span className="font-extrabold text-lg sm:text-[19px] tracking-[0.06em] uppercase bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-[#7DD3FC] bg-clip-text text-transparent block leading-none">
            SPLIZZY
          </span>
          <span className="text-[10.5px] text-slate-500 dark:text-[#A1A1B5] font-medium tracking-normal block mt-0.5">
            Good times. Fair bills.
          </span>
        </div>
      )}
    </div>
  );
};