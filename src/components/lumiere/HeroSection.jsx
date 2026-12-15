import React, { useState } from 'react';
import { ArrowRight, Utensils, Sparkles } from 'lucide-react';
import { lumiereData } from '../../data/restaurantData';
import EmberParticles from '../EmberParticles';

export default function HeroSection({ onOrderNow, onOpenReserve }) {
  const [activeSlide, setActiveSlide] = useState(0);

  const heroSlides = [
    {
      titleRed: "CUISINE",
      titleWhite: "MADE FOR YOU!",
      subtitle: "Experience the perfect blend of culinary art with our freshly prepared signature dishes.",
      pizzaImg: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=85",
      chickenImg: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=700&q=85",
    },
    {
      titleRed: "ARTISAN",
      titleWhite: "WOOD-FIRED CRUST",
      subtitle: "Slow-fermented sourdough pizza baked at 900°F with San Marzano tomatoes and fior di latte.",
      pizzaImg: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=85",
      chickenImg: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=700&q=85",
    },
    {
      titleRed: "ROYAL",
      titleWhite: "CHEF SIGNATURES",
      subtitle: "Succulent herb-crusted rotisserie and prime aged meats infused with flame-kissed spices.",
      pizzaImg: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=85",
      chickenImg: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=700&q=85",
    },
    {
      titleRed: "GOURMET",
      titleWhite: "EXPERIENCE",
      subtitle: "An unforgettable symphony of flavors, aromas and handcrafted luxury in every dining moment.",
      pizzaImg: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=85",
      chickenImg: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=700&q=85",
    }
  ];

  const current = heroSlides[activeSlide];

  return (
    <section id="home" className="relative min-h-[580px] lg:min-h-[640px] bg-[#09090c] overflow-hidden flex items-center ember-bg border-b border-amber-500/10">
      {/* Floating Canvas Embers */}
      <EmberParticles count={35} color="amber" />

      {/* Atmospheric Background Glows */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-red-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-amber-500/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 w-full z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          
          {/* Left Hero Content (5 Cols) */}
          <div className="lg:col-span-5 space-y-6 text-left">
            {/* Script Tagline */}
            <div className="flex items-center gap-2">
              <span className="font-script text-2xl md:text-3xl text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]">
                {lumiereData.hero.cursiveSubtitle}
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-1">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none">
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-red-600 to-rose-500 drop-shadow-[0_0_20px_rgba(220,38,38,0.4)]">
                  {current.titleRed}
                </span>
                <span className="block text-white font-extrabold tracking-tight mt-1">
                  {current.titleWhite}
                </span>
              </h1>
            </div>

            {/* Descriptive Body */}
            <p className="text-sm md:text-base text-gray-300 max-w-md font-normal leading-relaxed">
              {current.subtitle}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onOrderNow}
                className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 hover:from-red-600 hover:to-red-400 text-white font-extrabold text-xs md:text-sm uppercase tracking-wider px-7 py-3.5 rounded-full shadow-lg shadow-red-900/50 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 pulse-btn cursor-pointer"
              >
                <span>{lumiereData.hero.orderBtnText}</span>
                <ArrowRight size={16} />
              </button>

              <a
                href="#menu"
                className="bg-[#121216] hover:bg-[#1a1a22] text-gray-200 hover:text-amber-400 font-semibold text-xs md:text-sm uppercase tracking-wider px-6 py-3.5 rounded-full border border-white/20 hover:border-amber-400/50 flex items-center gap-2 transition-all cursor-pointer backdrop-blur-sm"
              >
                <span>{lumiereData.hero.menuBtnText}</span>
                <Utensils size={14} className="text-amber-400" />
              </a>
            </div>

            {/* Bottom Guarantee Banner */}
            <div className="pt-2">
              <p className="text-[11px] md:text-xs tracking-wider text-amber-400/90 font-bold flex items-center gap-2 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                <span>{lumiereData.hero.subtext}</span>
              </p>
            </div>
          </div>

          {/* Right Hero Visuals (7 Cols) */}
          <div className="lg:col-span-7 relative flex items-center justify-center">
            
            {/* Discount Badge on Top Right */}
            <div className="absolute -top-4 right-2 sm:right-6 md:right-12 z-30 text-right bg-gradient-to-b from-[#1c1c24]/90 to-black/90 border border-amber-500/40 rounded-xl p-3 shadow-2xl backdrop-blur-md">
              <span className="block text-[10px] uppercase tracking-wider font-extrabold text-amber-300">
                {lumiereData.hero.discountBadge.line1}
              </span>
              <span className="block font-black text-3xl sm:text-4xl text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.7)] leading-tight">
                {lumiereData.hero.discountBadge.percent}
              </span>
              <span className="block text-[9px] uppercase tracking-wider font-bold text-gray-300">
                {lumiereData.hero.discountBadge.line2}
              </span>
            </div>

            {/* Giant Circular Food Platter Presentation */}
            <div className="relative w-full max-w-[560px] aspect-square flex items-center justify-center">
              
              {/* Outer Golden Glow Rings */}
              <div className="absolute inset-0 rounded-full border border-amber-500/20 animate-spin-slow pointer-events-none" />
              <div className="absolute inset-4 rounded-full border border-red-500/15 pointer-events-none" />
              <div className="absolute inset-10 bg-gradient-to-tr from-amber-600/20 via-red-600/15 to-transparent rounded-full blur-2xl pointer-events-none" />

              {/* Pizza Base (Large Circular Dish) */}
              <div className="relative w-[85%] h-[85%] rounded-full overflow-hidden shadow-2xl border-4 border-[#252530] transform hover:rotate-3 transition-transform duration-700 group">
                <img
                  src={current.pizzaImg}
                  alt="Lumière Signature Pizza"
                  className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Herb Roasted Chicken Pan / Platter (Overlaid Bottom Right) */}
              <div className="absolute -bottom-2 -right-2 sm:bottom-0 sm:right-0 w-[55%] h-[55%] rounded-full overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.9)] border-4 border-amber-500/40 group">
                <img
                  src={current.chickenImg}
                  alt="Crispy Herb Roasted Chicken"
                  className="w-full h-full object-cover object-center transform group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-amber-500/10 pointer-events-none" />
              </div>

              {/* Carousel Pagination Indicator Dots */}
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center space-x-2.5 z-20 bg-black/60 px-3.5 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
                {heroSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      activeSlide === idx 
                        ? 'w-6 bg-gradient-to-r from-red-500 to-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]' 
                        : 'w-2 bg-gray-600 hover:bg-gray-400'
                    }`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
