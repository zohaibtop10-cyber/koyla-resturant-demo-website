import React, { useState } from 'react';
import { ArrowRight, Utensils, Sparkles, Leaf, ChefHat, Timer, Award, ShieldCheck } from 'lucide-react';
import EmberParticles from '../EmberParticles';
import { sound } from '../../utils/audio';

export default function LumiereHero({ onOrderNow, onOpenReserve }) {
  const [activeSlide, setActiveSlide] = useState(0);

  const heroSlides = [
    {
      id: 0,
      cursiveSubtitle: "Rich. Exquisite. Unforgettable.",
      titleCrimson: "CUISINE",
      titleWhite: "MADE FOR YOU!",
      subtitle: "Experience the perfect blend of culinary art with our freshly prepared signature dishes crafted over open oak embers.",
      pizzaImg: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=85",
      chickenImg: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=700&q=85",
    },
    {
      id: 1,
      cursiveSubtitle: "Fire-Kissed & Artisan Baked",
      titleCrimson: "ARTISAN",
      titleWhite: "WOOD-FIRED CRUST",
      subtitle: "Slow-fermented sourdough pizza baked at 900°F with San Marzano tomatoes, fresh fior di latte, and basil leaves.",
      pizzaImg: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=85",
      chickenImg: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=700&q=85",
    },
    {
      id: 2,
      cursiveSubtitle: "Masterful Gastronomy",
      titleCrimson: "ROYAL",
      titleWhite: "CHEF SIGNATURES",
      subtitle: "Succulent herb-crusted rotisserie and prime aged meats infused with rich aromatic spices and red wine reductions.",
      pizzaImg: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=85",
      chickenImg: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=700&q=85",
    },
    {
      id: 3,
      cursiveSubtitle: "Love at First Bite",
      titleCrimson: "GOURMET",
      titleWhite: "FEAST EXPERIENCE",
      subtitle: "An unforgettable symphony of flavors, aromas, and handcrafted luxury in every dining moment at Lumière.",
      pizzaImg: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=85",
      chickenImg: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=700&q=85",
    },
  ];

  const current = heroSlides[activeSlide];

  return (
    <div className="relative bg-[#080707] text-white overflow-hidden select-none">
      
      {/* =========================================================================
          FIRE-LIT HERO SECTION (HeroSection)
      ========================================================================= */}
      <section
        id="home"
        className="relative min-h-[580px] lg:min-h-[640px] flex items-center border-b border-[#EBA038]/10 overflow-hidden"
      >
        {/* Floating Rising Amber Ember Particles */}
        <EmberParticles count={32} color="amber" />

        {/* Deep Atmospheric Glows */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-[#C81E25]/18 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-[#EBA038]/16 rounded-full blur-[140px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 w-full z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            
            {/* Left Column (5 Cols): Script Eyebrow, Massive Title, Subtitle & CTAs */}
            <div className="lg:col-span-5 space-y-5 text-left">
              
              {/* Script Eyebrow in Great Vibes / Dancing Script */}
              <div className="flex items-center gap-2">
                <span className="font-['Great_Vibes',cursive] text-2xl md:text-3xl text-[#EBA038] tracking-wide drop-shadow-[0_0_10px_rgba(235,160,56,0.5)]">
                  {current.cursiveSubtitle}
                </span>
              </div>

              {/* Massive Hero Display in Oswald / Condensed */}
              <div className="space-y-1">
                <h1 className="font-['Oswald',sans-serif] tracking-tight leading-[1.02]">
                  <span className="block text-5xl sm:text-6xl md:text-7xl font-black uppercase text-transparent bg-clip-text bg-gradient-to-r from-[#C81E25] via-[#DC2626] to-[#E53E3E] drop-shadow-[0_0_20px_rgba(200,30,37,0.4)]">
                    {current.titleCrimson}
                  </span>
                  <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold uppercase text-white tracking-tight mt-1">
                    {current.titleWhite}
                  </span>
                </h1>
              </div>

              {/* Descriptive Body Copy in Inter */}
              <p className="text-sm md:text-base text-[#B8B2AC] max-w-md font-light leading-relaxed">
                {current.subtitle}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {/* Primary Crimson CTA */}
                <button
                  onClick={() => {
                    sound.playChime();
                    if (onOrderNow) {
                      onOrderNow();
                    } else {
                      const el = document.getElementById('crunch-menu');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="bg-gradient-to-r from-[#C81E25] via-[#DC2626] to-[#b71b21] hover:from-[#DC2626] hover:to-[#e03131] text-white font-extrabold text-xs md:text-sm uppercase tracking-wider px-7 py-3.5 rounded-full shadow-lg shadow-red-900/50 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <span>Order Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Secondary Dark Charcoal CTA */}
                <a
                  href="#crunch-menu"
                  onClick={() => sound.playPop()}
                  className="bg-[#141212] hover:bg-white/10 text-neutral-200 hover:text-[#EBA038] font-semibold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 rounded-full border border-white/20 hover:border-[#EBA038]/50 flex items-center gap-2 transition-all cursor-pointer backdrop-blur-sm"
                >
                  <span>Explore Menu</span>
                  <Utensils className="w-3.5 h-3.5 text-[#EBA038]" />
                </a>
              </div>

              {/* Live Oak Embers Guarantee Ticker */}
              <div className="pt-2">
                <p className="text-[11px] md:text-xs tracking-wider text-[#EBA038] font-bold flex items-center gap-2 uppercase font-['Oswald',sans-serif]">
                  <span className="w-2 h-2 rounded-full bg-[#EBA038] animate-ping" />
                  <span>100% FRESHLY PREPARED OVER OAK EMBERS</span>
                </p>
              </div>

            </div>

            {/* Right Column (7 Cols): Sizzling Platter & Discount Badge Visuals */}
            <div className="lg:col-span-7 relative flex items-center justify-center">
              
              {/* Discount Badge on Top-Right */}
              <div className="absolute -top-4 right-2 sm:right-6 md:right-10 z-30 text-right bg-gradient-to-b from-[#1c1c24]/90 to-black/95 border border-[#EBA038]/50 rounded-xl p-3 shadow-2xl backdrop-blur-md">
                <span className="block text-[10px] uppercase tracking-wider font-extrabold text-[#EBA038]">
                  CRUNCH FEST
                </span>
                <span className="block font-['Oswald',sans-serif] font-black text-3xl sm:text-4xl text-[#EBA038] drop-shadow-[0_0_12px_rgba(235,160,56,0.7)] leading-none my-0.5">
                  50%
                </span>
                <span className="block text-[9px] uppercase tracking-wider font-bold text-gray-300">
                  OFF TODAY
                </span>
              </div>

              {/* Giant Circular Food Platter Presentation */}
              <div className="relative w-full max-w-[540px] aspect-square flex items-center justify-center">
                
                {/* Outer Golden Amber Glow Rings */}
                <div className="absolute inset-0 rounded-full border border-[#EBA038]/25 pointer-events-none" />
                <div className="absolute inset-4 rounded-full border border-red-500/20 pointer-events-none" />
                <div className="absolute inset-10 bg-gradient-to-tr from-[#EBA038]/20 via-[#C81E25]/15 to-transparent rounded-full blur-2xl pointer-events-none" />

                {/* Primary Large Circular Artisan Pizza Dish */}
                <div className="relative w-[85%] h-[85%] rounded-full overflow-hidden shadow-2xl border-4 border-[#252530] transform hover:rotate-2 transition-transform duration-700 group">
                  <img
                    src={current.pizzaImg}
                    alt="Lumière Artisan Pizza"
                    className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Overlaid Roasted Chicken Platter (Bottom-Right) */}
                <div className="absolute -bottom-2 -right-2 sm:bottom-0 sm:right-0 w-[55%] h-[55%] rounded-full overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.9)] border-4 border-[#EBA038]/50 group">
                  <img
                    src={current.chickenImg}
                    alt="Crispy Herb Roasted Chicken"
                    className="w-full h-full object-cover object-center transform group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-[#EBA038]/10 pointer-events-none" />
                </div>

                {/* Slide Pagination Indicator Dots */}
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex items-center space-x-2.5 z-20 bg-black/70 px-3.5 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
                  {heroSlides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        sound.playPop();
                        setActiveSlide(idx);
                      }}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        activeSlide === idx
                          ? 'w-6 bg-gradient-to-r from-[#C81E25] to-[#EBA038] shadow-[0_0_8px_rgba(235,160,56,0.8)]'
                          : 'w-2 bg-neutral-600 hover:bg-neutral-400'
                      }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>

              </div>

            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          LAYER 4: BASE TRUST BAR (HeroTrustBar)
      ========================================================================= */}
      <div className="bg-[#141212] border-b border-white/10 py-4 px-4 sm:px-6 relative z-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-white/10 items-center">
            
            {/* 1. Fresh Ingredients */}
            <div className="flex items-center justify-center gap-2.5 py-2 lg:py-0 px-2">
              <Leaf className="text-[#C81E25] w-5 h-5 shrink-0 stroke-[2.2]" />
              <span className="font-['Oswald',sans-serif] text-xs md:text-sm font-bold tracking-wider uppercase text-white whitespace-nowrap">
                FRESH INGREDIENTS
              </span>
            </div>

            {/* 2. Expertly Baked */}
            <div className="flex items-center justify-center gap-2.5 py-2 lg:py-0 px-2">
              <ChefHat className="text-[#C81E25] w-5 h-5 shrink-0 stroke-[2.2]" />
              <span className="font-['Oswald',sans-serif] text-xs md:text-sm font-bold tracking-wider uppercase text-white whitespace-nowrap">
                EXPERTLY BAKED
              </span>
            </div>

            {/* 3. Fast Delivery */}
            <div className="flex items-center justify-center gap-2.5 py-2 lg:py-0 px-2">
              <Timer className="text-[#C81E25] w-5 h-5 shrink-0 stroke-[2.2]" />
              <span className="font-['Oswald',sans-serif] text-xs md:text-sm font-bold tracking-wider uppercase text-white whitespace-nowrap">
                FAST DELIVERY
              </span>
            </div>

            {/* 4. Best Quality */}
            <div className="flex items-center justify-center gap-2.5 py-2 lg:py-0 px-2">
              <Award className="text-[#C81E25] w-5 h-5 shrink-0 stroke-[2.2]" />
              <span className="font-['Oswald',sans-serif] text-xs md:text-sm font-bold tracking-wider uppercase text-white whitespace-nowrap">
                BEST QUALITY
              </span>
            </div>

            {/* 5. Secure Payment */}
            <div className="flex items-center justify-center gap-2.5 py-2 lg:py-0 px-2 col-span-2 sm:col-span-1">
              <ShieldCheck className="text-[#C81E25] w-5 h-5 shrink-0 stroke-[2.2]" />
              <span className="font-['Oswald',sans-serif] text-xs md:text-sm font-bold tracking-wider uppercase text-white whitespace-nowrap">
                SECURE PAYMENT
              </span>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
