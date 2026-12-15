import React from 'react';

export default function FlavoroLogo({ className = '', cms }) {
  const logoImg = cms?.footer?.logoUrl || cms?.navbar?.logoUrl;
  const brandTitle = cms?.navbar?.brandLabel || cms?.brandName || 'Flavoro';
  const brandSub = cms?.navbar?.brandSubtext || '• RESTAURANT •';

  return (
    <a href="#home" className={`group flex items-center gap-3 select-none ${className}`}>
      {logoImg ? (
        <img
          src={logoImg}
          alt={brandTitle}
          className="h-11 w-auto max-w-[160px] rounded-xl object-contain border border-white/15 bg-black/30 p-0.5"
        />
      ) : (
        <div className="relative flex items-center justify-center">
          <svg
            viewBox="0 0 48 48"
            className="w-10 h-10 drop-shadow-[0_0_10px_rgba(255,138,0,0.45)] group-hover:scale-105 transition-transform"
            fill="none"
          >
            {/* Chef Hat / Steam Accent */}
            <path
              d="M13 15C13 10.5 16.8 8 20.5 9.2C22 7.2 26 7.2 27.5 9.2C31.2 8 35 10.5 35 15C35 17.5 33.2 19.2 31 19.6H17C14.8 19.2 13 17.5 13 15Z"
              stroke="#FF8A00"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Fork */}
            <path
              d="M18 22V39M15 22V27.5C15 29.5 16.4 30.8 18 30.8C19.6 30.8 21 29.5 21 27.5V22"
              stroke="#FF8A00"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Spoon */}
            <path
              d="M30 31V39M30 22C27.8 22 26.5 24.1 26.5 26.7C26.5 29.3 27.8 31 30 31C32.2 31 33.5 29.3 33.5 26.7C33.5 24.1 32.2 22 30 22Z"
              stroke="#FFB800"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
      {!cms?.navbar?.logoOnly && (
        <div className="flex flex-col -space-y-1">
          <span className="font-brand text-2xl sm:text-[27px] font-bold tracking-wide text-white group-hover:text-tangerine-400 transition-colors">
            {brandTitle}
          </span>
          <span className="font-sans text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.28em] text-[#CFC8C0] font-semibold pl-0.5">
            {brandSub}
          </span>
        </div>
      )}
    </a>
  );
}
