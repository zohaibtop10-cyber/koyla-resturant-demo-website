import React from 'react';
import { Calendar, Sparkles } from 'lucide-react';
import { sound } from '../../utils/audio';

// Symmetrical minimalist SVG botanical branch flourish
function BotanicalBranch({ className = "w-28 h-28" }) {
  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M50 110 C50 70, 30 35, 15 10" />
      <path d="M46 80 C36 74, 30 62, 38 54 C48 58, 48 72, 46 80 Z" />
      <path d="M38 55 C26 50, 22 38, 30 30 C40 34, 40 48, 38 55 Z" />
      <path d="M26 30 C16 26, 14 14, 22 8 C30 12, 30 24, 26 30 Z" />
      <path d="M50 95 C60 90, 68 78, 62 70 C52 74, 50 88, 50 95 Z" />
      <path d="M42 68 C52 64, 58 52, 52 44 C42 48, 42 62, 42 68 Z" />
    </svg>
  );
}

export default function ReservationBanner({ onOpenReserve, cms }) {
  const rb = cms?.homeSections?.reservationBanner || {};
  const accent = rb.accentColor || cms?.themeColor || '#FF5500';
  return (
    <section id="reserve-banner" className="py-24 px-6 relative overflow-hidden text-center bg-[#070504]">
      {rb.bgImageUrl && (
        <img src={rb.bgImageUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" />
      )}
      {/* Central Subtle Radial Dark-Red Ambiance */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,85,0,0.18) 0%, rgba(10,10,10,0.85) 60%, #070504 100%)',
        }}
      />

      {/* Flanking Botanical Art on Far-Left & Far-Right Edges */}
      <div className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 text-[#FF5500]/25 pointer-events-none hidden sm:block">
        <BotanicalBranch className="w-24 sm:w-32 h-36" />
      </div>
      <div className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 text-[#FF5500]/25 pointer-events-none hidden sm:block transform scale-x-[-1]">
        <BotanicalBranch className="w-24 sm:w-32 h-36" />
      </div>

      {/* Center Stack Content */}
      <div className="max-w-2xl mx-auto relative z-10 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5500]/10 border border-[#FF5500]/30 text-[#F8B12C] text-xs font-semibold tracking-wider uppercase mb-1">
          <Sparkles className="w-3.5 h-3.5 text-[#F8B12C]" />
          <span>{rb.badgeText || 'Curated Dining Experience'}</span>
        </div>

        <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight leading-tight">
          {rb.heading || 'Reserve Your Table Today'}
        </h2>

        <p className="text-neutral-300 text-sm md:text-base max-w-lg mx-auto leading-relaxed font-light">
          {rb.subtitle || "Whether it's a romantic dinner, business meeting, or special celebration, your table awaits."}
        </p>

        <div className="pt-4">
          <button
            onClick={() => {
              sound.playChime();
              if (onOpenReserve) onOpenReserve();
            }}
            style={{ background: `linear-gradient(to right, ${accent}, ${cms?.secondaryColor || '#E64A00'})` }}
            className="inline-flex items-center gap-2.5 text-white font-semibold text-sm px-8 py-3.5 rounded-full shadow-[0_6px_25px_rgba(255,85,0,0.4)] hover:shadow-[0_8px_32px_rgba(255,85,0,0.6)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>{rb.btnText || 'Reserve Your Table'}</span>
          </button>
        </div>

        <p className="text-[11px] text-neutral-400 font-light pt-2">
          {rb.footnote || 'Complimentary valet parking & sommelier consultation included with every dinner reservation.'}
        </p>
      </div>
    </section>
  );
}
