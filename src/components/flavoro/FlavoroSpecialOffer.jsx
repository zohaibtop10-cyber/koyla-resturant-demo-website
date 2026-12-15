import React, { useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { PROMO_SLIDES } from '../../data/flavoroData';

export default function FlavoroSpecialOffer({ onOrderWithPromo }) {
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [isFading, setIsFading] = useState(false);

  const toggleSlide = () => {
    setIsFading(true);
    setTimeout(() => {
      setCurrentSlideIdx((prev) => (prev + 1) % PROMO_SLIDES.length);
      setIsFading(false);
    }, 220);
  };

  const slide = PROMO_SLIDES[currentSlideIdx];

  return (
    <section id="special-offer" className="py-6 sm:py-8 bg-obsidian-950">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Frame */}
        <div className="relative rounded-3xl bg-gradient-to-r from-obsidian-900 via-[#19120c] to-obsidian-900 border border-tangerine-500/25 p-6 sm:p-8 lg:p-10 shadow-[0_16px_50px_rgba(0,0,0,0.7)] overflow-hidden">
          
          {/* Ambient Warm Corner Glow */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-tangerine-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Floating Fresh Herbs */}
          <svg
            className="hidden md:block absolute top-5 left-[37%] w-7 h-7 opacity-85 leaf-float-a pointer-events-none"
            viewBox="0 0 64 64"
            fill="none"
          >
            <path d="M12 46C14 22 34 10 54 12C52 34 38 50 12 46Z" fill="#22C55E" />
          </svg>
          <svg
            className="hidden md:block absolute bottom-5 right-[8%] w-7 h-7 opacity-85 leaf-float-b pointer-events-none"
            viewBox="0 0 64 64"
            fill="none"
          >
            <path d="M12 46C14 22 34 10 54 12C52 34 38 50 12 46Z" fill="#16A34A" />
          </svg>

          {/* Promo Slide Content */}
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center transition-opacity duration-200 ${
              isFading ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {/* Left Column: Offer Details & CTA */}
            <div className="lg:col-span-5 space-y-4 sm:space-y-5">
              {/* Tilted Brush Tag */}
              <div className="inline-block">
                <div className="special-offer-ribbon px-4 py-1 shadow-md -rotate-2 transform">
                  <span className="font-brand text-xs sm:text-[13px] font-bold text-obsidian-950 uppercase tracking-wider">
                    {slide.badge}
                  </span>
                </div>
              </div>

              {/* Headline */}
              <div className="space-y-1">
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-tight">
                  {slide.headlinePrefix}
                  <span className="text-golden-500 font-extrabold">{slide.highlightText}</span>
                  <span className="block text-2xl sm:text-[29px] mt-1 font-bold text-white">
                    {slide.headlineSuffix}
                  </span>
                </h2>
              </div>

              {/* Caption */}
              <p className="text-xs sm:text-sm text-[#CFC8C0] leading-relaxed max-w-sm">
                {slide.caption}
              </p>

              {/* Order Now Button */}
              <div className="pt-1">
                <button
                  onClick={onOrderWithPromo}
                  className="btn-shine inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 rounded-full bg-gradient-to-r from-tangerine-500 to-tangerine-600 hover:from-tangerine-400 hover:to-tangerine-500 text-obsidian-950 font-extrabold text-xs sm:text-[13px] shadow-orange-glow transition-all duration-300 active:scale-95 cursor-pointer"
                >
                  <span>Order Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Middle Column: Platter with Chilled Drink */}
            <div className="lg:col-span-4 flex items-center justify-center relative">
              <div className="relative w-full max-w-[320px] sm:max-w-[380px] aspect-square flex items-center justify-center">
                
                {/* Platter Shadow Ring */}
                <div className="w-[88%] h-[88%] rounded-full p-2 bg-gradient-to-b from-[#251b14] to-[#0c0906] shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-white/10 overflow-hidden flex items-center justify-center">
                  <img
                    src={slide.img}
                    alt="Special Offer Platter"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>

                {/* Chilled Cola with Ice Cubes Floating Beside Platter */}
                <div className="absolute -top-3 right-2 w-16 h-28 sm:w-20 sm:h-36 rounded-2xl overflow-hidden shadow-2xl border border-white/15 drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
                  <img
                    src="https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=260&q=80"
                    alt="Chilled Soft Drink"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Hand-Painted Splash Tag */}
            <div className="lg:col-span-3 flex items-center justify-center lg:justify-end">
              <div className="relative w-44 h-36 sm:w-52 sm:h-40 flex items-center justify-center">
                {/* Painted Brush Splash SVG */}
                <svg
                  className="absolute inset-0 w-full h-full drop-shadow-[0_12px_24px_rgba(255,184,0,0.28)]"
                  viewBox="0 0 240 190"
                  fill="none"
                >
                  <path
                    d="M18 32C45 14 140 8 208 20C224 23 230 34 218 45C232 54 228 74 212 82C228 94 226 118 206 128C220 140 212 162 184 168C128 180 58 178 24 166C8 160 6 144 20 135C4 124 8 102 22 93C6 82 10 56 26 48C10 43 8 38 18 32Z"
                    fill="#FFB800"
                  />
                  {/* Hand-Drawn Doodle Crown / Sparkles / Hearts */}
                  <path
                    d="M70 12L74 2L82 10L90 3L88 15"
                    stroke="#FFB800"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M168 18C168 12 175 10 177 15C180 10 187 13 185 19C183 24 176 28 176 28C176 28 168 23 168 18Z"
                    stroke="#FFB800"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M214 34L224 28L218 39"
                    stroke="#FFB800"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M126 176C128 183 134 185 138 179"
                    stroke="#FFB800"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Text Centered Inside Splash */}
                <div className="relative z-10 text-center font-brand text-obsidian-950 -rotate-2 select-none">
                  {slide.splashLines.map((line, idx) => (
                    <span key={idx} className="block text-xl sm:text-2xl font-bold leading-tight">
                      {line}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Slide Switch Control */}
          <button
            onClick={toggleSlide}
            className="absolute top-1/2 right-3 sm:right-4 -translate-y-1/2 w-8 h-8 rounded-full bg-obsidian-850/80 hover:bg-tangerine-500 hover:text-obsidian-950 text-stone-300 border border-white/10 flex items-center justify-center transition shadow-lg z-30 cursor-pointer"
            aria-label="Next Special Offer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
