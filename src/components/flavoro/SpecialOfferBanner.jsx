import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { sound } from '../../utils/audio';

/**
 * Organic rough paint-brush stroke behind "Special Offer" text (Warm Golden Amber / Flame Orange)
 */
function BrushStrokeBadge({ text = "Special Offer" }) {
  return (
    <div className="-rotate-3 inline-block relative px-5 py-1.5 select-none">
      <svg
        className="absolute inset-0 w-full h-full filter drop-shadow-[0_3px_12px_rgba(255,85,0,0.5)]"
        viewBox="0 0 170 44"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M6 22 C14 10, 32 6, 85 8 C135 10, 156 12, 164 19 C168 25, 162 34, 148 38 C120 42, 45 40, 18 36 C8 34, 3 28, 6 22 Z"
          fill="#FFA000"
        />
        <path
          d="M12 24 C30 14, 75 12, 120 14 C145 16, 158 20, 154 26 C140 32, 90 34, 40 32 C20 30, 10 28, 12 24 Z"
          fill="#FF5500"
          opacity="0.5"
        />
      </svg>
      <span className="relative z-10 font-script font-bold text-[#140C07] text-lg sm:text-xl leading-none tracking-wide">
        {text}
      </span>
    </div>
  );
}

/**
 * Rising animated steam wisps above the hot sizzling platter
 */
function SteamWisps() {
  return (
    <div className="absolute -top-12 inset-x-0 h-20 pointer-events-none flex justify-center items-center gap-7 opacity-60 z-30">
      <div className="w-1.5 h-14 rounded-full bg-gradient-to-t from-white/40 via-white/20 to-transparent blur-[2px] animate-pulse" />
      <div className="w-2 h-16 rounded-full bg-gradient-to-t from-white/50 via-white/25 to-transparent blur-[2px] animate-pulse delay-300 -translate-y-2" />
      <div className="w-1.5 h-12 rounded-full bg-gradient-to-t from-white/30 via-white/15 to-transparent blur-[2px] animate-pulse delay-700" />
    </div>
  );
}

/**
 * Tilted charcoal-black paint-splash patch with Fresh, Tasty, Healthy + golden outline doodles
 */
function CharcoalBrushPatch() {
  return (
    <div className="relative w-52 h-44 sm:w-60 sm:h-48 flex items-center justify-center select-none">
      {/* Minimalist golden doodles around outer edges */}
      {/* Sparkle 1 (Top-Left) */}
      <span className="absolute -top-2 left-4 text-[#FFA000] text-base drop-shadow select-none">✦</span>

      {/* Tiny Flame (Top-Right) */}
      <svg
        className="absolute -top-1 right-5 w-5 h-5 text-[#FF5500] drop-shadow rotate-12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
      </svg>

      {/* Mini Sparkle (Right-Middle) */}
      <span className="absolute top-1/2 -right-2 -translate-y-1/2 text-[#FFA000] text-sm drop-shadow select-none">✦</span>

      {/* Sparkle 2 (Bottom-Left) */}
      <span className="absolute -bottom-1 left-7 text-[#FFA000] text-sm drop-shadow select-none">✦</span>

      {/* Irregular horizontal-brushed charcoal-black container */}
      <svg
        className="absolute inset-0 w-full h-full drop-shadow-[0_12px_30px_rgba(0,0,0,0.65)] transform -rotate-3"
        viewBox="0 0 240 190"
        fill="none"
      >
        <path
          d="M28 32 C70 14, 170 18, 210 32 C228 55, 222 120, 202 155 C160 178, 70 175, 28 152 C10 120, 14 58, 28 32 Z"
          fill="#100C09"
        />
        <path
          d="M36 38 C75 22, 162 26, 200 40 C214 62, 210 115, 192 148 C155 168, 78 165, 36 145 C22 118, 24 62, 36 38 Z"
          fill="#181310"
          opacity="0.95"
        />
      </svg>

      {/* 3 Center-stacked Script Words */}
      <div className="relative z-10 flex flex-col items-center justify-center space-y-0.5 text-center transform -rotate-2">
        <span className="font-script text-white text-3xl sm:text-4xl leading-[1.1] drop-shadow-md">
          Fresh
        </span>
        <span className="font-script text-[#FFA000] text-3xl sm:text-4xl leading-[1.1] drop-shadow-[0_2px_10px_rgba(255,164,56,0.4)]">
          Tasty
        </span>
        <span className="font-script text-white text-3xl sm:text-4xl leading-[1.1] drop-shadow-md">
          Healthy
        </span>
      </div>

      {/* Soft-blurred camera foreground green basil leaf */}
      <div className="absolute -bottom-3 -right-2 w-8 h-8 pointer-events-none filter blur-[0.8px] drop-shadow-lg z-30">
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full rotate-45">
          <path d="M12 46C14 22 34 10 54 12C52 34 38 50 12 46Z" fill="#3BA220" />
          <path d="M16 42C24 30 36 22 50 16" stroke="#52C432" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </svg>
      </div>
    </div>
  );
}

/**
 * SpecialOfferBanner: Standalone 3D Pop-Out "Special Offer 50% Off" Banner
 * Styled 100% in the Flavoro Warm Flame-Orange & Obsidian Theme
 */
export default function SpecialOfferBanner({
  onOrder,
  className = '',
  cms,
}) {
  const postHeroCfg = cms?.homeSections?.postHero || {};
  const promoColor = postHeroCfg.promoBgColor || cms?.themeColor || '#FF5500';
  const promoBadge = postHeroCfg.promoBadge || 'Special Offer';
  const promoHighlight = postHeroCfg.promoHighlight || cms?.offerDiscount || '50% off';
  const promoCaption = postHeroCfg.promoCaption || cms?.offerSubtext || "Good food brings together. Don't miss out!";
  const promoBtnText = postHeroCfg.promoBtnText || 'Order Now';
  const promoImg = postHeroCfg.promoImg || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80';
  const handleOrder = () => {
    sound.playChime();
    if (onOrder) {
      onOrder();
    } else {
      const target = document.getElementById('menu') || document.getElementById('crunch-deals');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div className={`w-full select-none ${className}`}>
      {/* Banner Container with overflow-visible for 3D Pop-Out Geometry */}
      <div className="relative overflow-visible rounded-3xl border-2 border-[#FF5500]/40 shadow-[0_0_45px_rgba(255,85,0,0.32),0_25px_65px_rgba(0,0,0,0.9)] transition-all duration-300">
        
        {/* Inner Clipped Background Layer */}
        <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
          {/* Deep Obsidian to Rich Dark Chocolate-Amber & Flame-Orange Gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#140D08] via-[#2A1406] to-[#451B03]" />

          {/* Warm Radial Spotlight behind Center Platter */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_52%_55%,rgba(255,85,0,0.35)_0%,rgba(248,177,44,0.14)_45%,transparent_70%)]" />

          {/* Left Obsidian Vignette for High-Contrast Typography */}
          <div className="absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-[#0C0806]/95 via-[#0C0806]/40 to-transparent" />

          {/* Subtle Right Edge Food Outline Doodles in Ambient Gold */}
          <div className="absolute right-4 inset-y-0 w-72 pointer-events-none opacity-15 flex flex-col justify-around items-end pr-4 text-[#FFA000]">
            <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.93V17a1 1 0 0 1-2 0v-.07A8 8 0 0 1 4.07 10H4a1 1 0 0 1 0-2h.07A8 8 0 0 1 11 4.07V4a1 1 0 0 1 2 0v.07A8 8 0 0 1 19.93 11H20a1 1 0 0 1 0 2h-.07A8 8 0 0 1 13 16.93z" />
            </svg>
            <svg viewBox="0 0 24 24" className="w-9 h-9" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
            </svg>
          </div>
        </div>

        {/* Three-Column Responsive Content Grid */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 px-6 sm:px-8 md:px-10 py-7 md:py-9">
          
          {/* =========================================================================
              LEFT COLUMN (4 Cols): Special Offer Eyebrow, 50% Off Headline & CTA
          ========================================================================= */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-4 space-y-3.5 z-20"
          >
            {/* 1. Brush-Stroke Eyebrow Badge */}
            <BrushStrokeBadge text={promoBadge} />

            {/* 2. Two-Line Serif Headline (Exact Reference Typography) */}
            <div className="space-y-1">
              <h3 className="font-serif font-bold text-white text-3xl sm:text-4xl md:text-[42px] leading-tight">
                {postHeroCfg.promoHeadlinePrefix || 'Get'}{' '}
                <span className="font-serif font-black text-[#FFA000] drop-shadow-[0_4px_22px_rgba(255,164,56,0.5)]">
                  {promoHighlight}
                </span>
              </h3>
              <p className="font-serif font-bold text-white text-xl sm:text-2xl md:text-[26px] leading-snug">
                {postHeroCfg.promoHeadlineSuffix || 'on Your Favourite Food!'}
              </p>
            </div>

            {/* 3. Reference Tagline */}
            <p className="text-xs sm:text-sm text-[#D4CFC9] font-sans font-light leading-relaxed max-w-xs">
              {promoCaption}
            </p>

            {/* 4. Primary Pill CTA Button */}
            <div className="pt-2">
              <button
                onClick={handleOrder}
                style={{
                  background: `linear-gradient(to right, ${promoColor}, ${cms?.secondaryColor || '#E64A00'})`,
                }}
                className="group inline-flex items-center gap-2 text-black font-sans font-bold text-sm px-7 py-3 sm:px-8 sm:py-3.5 rounded-full shadow-[0_4px_22px_rgba(255,85,0,0.5)] hover:shadow-[0_6px_32px_rgba(255,85,0,0.7)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <span>{promoBtnText}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5] group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>

          {/* =========================================================================
              CENTER COLUMN (5 Cols): Sizzling Platter & Iced Drink Visual
          ========================================================================= */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
            className="lg:col-span-5 relative flex justify-center items-end z-20 mt-4 lg:-mt-16"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-full max-w-[360px] sm:max-w-[420px] flex items-center justify-center drop-shadow-[0_22px_40px_rgba(0,0,0,0.85)]"
            >
              {/* Subtle Steam Wisps Rising Above Platter */}
              <SteamWisps />

              {/* Tall Glass of Chilled Iced Cola with condensation & lemon */}
              <div className="absolute -top-10 sm:-top-14 -right-1 sm:right-3 w-20 sm:w-24 h-36 sm:h-44 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 drop-shadow-[0_16px_32px_rgba(0,0,0,0.95)] z-20 group">
                <img
                  src="https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=300&q=80"
                  alt="Chilled Iced Cola with Lime"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>

              {/* Sizzling Gourmet Platter on Dark Wooden Base */}
              <div className="relative w-64 sm:w-76 md:w-84 aspect-square rounded-full p-2.5 bg-gradient-to-b from-[#251B14] to-[#0C0906] shadow-[0_25px_60px_rgba(0,0,0,0.95)] border-2 border-[#FFA000]/30 overflow-hidden flex items-center justify-center z-10 group">
                <img
                  src={promoImg}
                  alt="Gourmet Platter with Grilled Steak, Fries, Dip & Salad"
                  className="w-full h-full object-cover rounded-full filter brightness-105 contrast-105 group-hover:scale-105 transition-transform duration-700"
                />
              </div>

              {/* Floating Green Basil Leaf Accents */}
              <div className="absolute -bottom-2 -left-4 w-8 h-8 pointer-events-none drop-shadow-lg">
                <svg viewBox="0 0 64 64" fill="none" className="w-full h-full rotate-12">
                  <path d="M12 46C14 22 34 10 54 12C52 34 38 50 12 46Z" fill="#3BA220" />
                </svg>
              </div>

              <div className="absolute top-8 -left-6 w-6 h-6 pointer-events-none drop-shadow-md">
                <svg viewBox="0 0 64 64" fill="none" className="w-full h-full -rotate-45">
                  <path d="M12 46C14 22 34 10 54 12C52 34 38 50 12 46Z" fill="#2E8B16" />
                </svg>
              </div>

              {/* Glossy Cherry Tomato Garnish Accent */}
              <div className="absolute bottom-2 right-6 w-4 h-4 rounded-full bg-gradient-to-tr from-[#DC2626] to-[#EF4444] shadow-md border border-white/20 z-20 flex items-center justify-center pointer-events-none">
                <div className="w-1.5 h-1.5 rounded-full bg-white/60 -mt-1 -ml-1" />
              </div>
            </motion.div>
          </motion.div>

          {/* =========================================================================
              RIGHT COLUMN (3 Cols): Tilted Charcoal Freshness Patch
          ========================================================================= */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -6 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -3 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
            className="lg:col-span-3 relative flex justify-center items-center z-20"
          >
            <CharcoalBrushPatch />
          </motion.div>

        </div>
      </div>
    </div>
  );
}

export { SpecialOfferBanner, BrushStrokeBadge, CharcoalBrushPatch };
