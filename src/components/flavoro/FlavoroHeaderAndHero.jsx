import React, { useState, useRef } from 'react';
import { Utensils, Calendar, ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from 'lucide-react';
import { image2Data } from '../../data/restaurantData';
import FloatingHerbs from './FloatingHerbs';
import { sound } from '../../utils/audio';

export default function FlavoroHeaderAndHero({ onOpenReserve, onOpenCart, cartCount }) {
  const [activeNav, setActiveNav] = useState('Home');
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const categoryScrollRef = useRef(null);

  const heroDishes = [
    {
      title: "Roasted Herb Chicken & Fettuccine",
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85",
      tag: "Chef's Signature Platter"
    },
    {
      title: "Wood-Fired Truffle Margherita",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85",
      tag: "Artisanal Stone Baked"
    },
    {
      title: "Royal Gourmet Burger & Fries",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",
      tag: "Prime Smoked Beef"
    },
    {
      title: "Golden Dum Biryani Platter",
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=85",
      tag: "Slow-Cooked Dum Spices"
    }
  ];

  const scrollCategories = (direction) => {
    sound.playPop();
    if (categoryScrollRef.current) {
      const scrollAmount = direction === 'left' ? -280 : 280;
      categoryScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handleNavClick = (item) => {
    sound.playPop();
    setActiveNav(item);
    if (item === 'Menu') {
      const el = document.getElementById('crunch-menu');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (item === 'About' || item === 'Chef' || item === 'Product Overview' || item === 'Gallery') {
      const el = document.getElementById('about-team');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative">
      
      {/* =========================================================================
          EXACT NAVBAR FROM IMAGE 2
      ========================================================================= */}
      <header className="sticky top-0 z-40 bg-[#070709]/95 backdrop-blur-xl border-b border-orange-500/20 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo: Fork & knife emblem inside hat + Flavoro RESTAURANT */}
            <div 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-11 h-11 rounded-full border border-orange-500/50 flex items-center justify-center text-orange-400 bg-orange-950/30 group-hover:bg-orange-500 group-hover:text-black transition-all duration-300 shadow-lg shadow-orange-500/20">
                <Utensils size={20} />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-2xl md:text-3xl font-extrabold tracking-wider text-orange-400 drop-shadow-[0_0_12px_rgba(249,115,22,0.5)]">
                  {image2Data.brand.name}
                </span>
                <span className="text-[9px] uppercase tracking-[0.3em] text-gray-400 -mt-1 font-semibold group-hover:text-amber-300 transition-colors">
                  {image2Data.brand.sub}
                </span>
              </div>
            </div>

            {/* Nav Links */}
            <nav className="hidden lg:flex items-center space-x-7 text-xs font-semibold tracking-wider">
              {image2Data.navLinks.map((item) => (
                <button
                  key={item}
                  onClick={() => handleNavClick(item)}
                  className={`transition-all py-1.5 cursor-pointer relative ${
                    activeNav === item 
                      ? 'text-orange-400 font-bold drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]' 
                      : 'text-gray-300 hover:text-orange-300'
                  }`}
                >
                  <span>{item}</span>
                  {activeNav === item && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-orange-500 to-amber-400 shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
                  )}
                </button>
              ))}
            </nav>

            {/* Right Buttons: Cart and Book a Table */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  sound.playPop();
                  onOpenCart();
                }}
                className="relative p-2.5 rounded-full bg-[#14141a] border border-white/10 hover:border-orange-500/50 text-gray-200 hover:text-orange-400 transition-all hover:scale-105 active:scale-95"
                title="Cart"
              >
                <ShoppingBag size={19} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-orange-500 text-black text-[11px] font-black flex items-center justify-center border-2 border-black shadow">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  sound.playChime();
                  onOpenReserve();
                }}
                className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 hover:from-orange-400 hover:to-amber-400 text-black font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-lg shadow-lg shadow-orange-500/30 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Calendar size={14} className="stroke-[2.5]" />
                <span>Book a Table</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* =========================================================================
          EXACT HERO SECTION FROM IMAGE 2 (WITH FLOATING BASIL LEAVES)
      ========================================================================= */}
      <section className="relative py-14 md:py-24 overflow-hidden flavoro-hero-bg border-b border-orange-500/15">
        
        {/* Floating 3D Green Basil Leaves from Image 2 */}
        <FloatingHerbs />

        {/* Ambient Spotlights */}
        <div className="absolute top-1/4 right-1/4 w-[550px] h-[550px] bg-orange-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6 text-left">
              
              {/* Script Subtitle from Image 2 */}
              <div className="flex items-center gap-2">
                <span className="font-script text-3xl sm:text-4xl text-orange-400 drop-shadow-[0_0_12px_rgba(249,115,22,0.5)]">
                  {image2Data.hero.tag}
                </span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight leading-none">
                <span className="text-white block text-4xl sm:text-5xl md:text-6xl font-bold">
                  Delicious Food
                </span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 block font-script text-6xl sm:text-7xl md:text-8xl mt-1 drop-shadow-[0_0_20px_rgba(249,115,22,0.4)]">
                  Made with Love ♡
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-sm md:text-base text-gray-300 max-w-lg leading-relaxed font-normal">
                {image2Data.hero.subtitle}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-3">
                <button
                  onClick={() => {
                    sound.playPop();
                    const el = document.getElementById('crunch-menu');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 hover:from-orange-400 hover:to-amber-300 text-black font-extrabold text-xs sm:text-sm uppercase tracking-wider px-8 py-3.5 rounded-full shadow-xl shadow-orange-500/30 flex items-center gap-2.5 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Utensils size={16} />
                  <span>{image2Data.hero.btnPrimary}</span>
                </button>

                <button
                  onClick={() => {
                    sound.playChime();
                    onOpenReserve();
                  }}
                  className="bg-[#121218] hover:bg-[#1a1a24] text-gray-200 hover:text-orange-400 font-bold text-xs sm:text-sm uppercase tracking-wider px-7 py-3.5 rounded-full border border-white/20 hover:border-orange-500/60 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md"
                >
                  <Calendar size={15} className="text-orange-400" />
                  <span>{image2Data.hero.btnSecondary}</span>
                </button>
              </div>

            </div>

            {/* Right Visual Food Platter from Image 2 */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <div className="relative w-full max-w-[520px] aspect-square flex items-center justify-center">
                
                {/* Glowing Outer Rings */}
                <div className="absolute inset-0 rounded-full border border-orange-500/25 animate-spin-slow pointer-events-none" />
                <div className="absolute inset-4 rounded-full border border-amber-500/15 pointer-events-none" />
                <div className="absolute inset-8 bg-gradient-to-tr from-orange-600/30 via-amber-500/20 to-transparent rounded-full blur-2xl pointer-events-none" />

                {/* Center Food Platter Plate */}
                <div className="relative w-[92%] h-[92%] rounded-full overflow-hidden border-4 border-orange-500/40 shadow-[0_20px_50px_rgba(0,0,0,0.95)] group cursor-pointer">
                  <img
                    src={heroDishes[activeSlide].image}
                    alt={heroDishes[activeSlide].title}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                  {/* Dish Title Overlay */}
                  <div className="absolute bottom-6 left-6 right-6 text-center bg-black/70 backdrop-blur-md py-2 px-4 rounded-full border border-white/10">
                    <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest block">{heroDishes[activeSlide].tag}</span>
                    <span className="text-xs font-bold text-white tracking-wide truncate">{heroDishes[activeSlide].title}</span>
                  </div>
                </div>

                {/* Interactive Carousel Dots */}
                <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 flex items-center space-x-2.5 bg-black/80 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md z-30">
                  {heroDishes.map((_, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => {
                        sound.playPop();
                        setActiveSlide(idx);
                      }}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        activeSlide === idx 
                          ? 'w-6 bg-gradient-to-r from-orange-500 to-amber-400 shadow-[0_0_8px_rgba(249,115,22,0.8)]' 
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

      {/* =========================================================================
          EXACT CATEGORIES SLIDER STRIP FROM IMAGE 2
      ========================================================================= */}
      <section className="py-12 bg-[#08080b] border-b border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center">
            
            {/* Scroll Left */}
            <button
              onClick={() => scrollCategories('left')}
              className="absolute -left-2 sm:-left-4 z-20 w-10 h-10 rounded-full bg-black/90 border border-orange-500/50 text-orange-400 hover:bg-orange-500 hover:text-black flex items-center justify-center transition-all cursor-pointer shadow-xl hover:scale-110 active:scale-90"
              aria-label="Scroll left"
            >
              <ChevronLeft size={20} />
            </button>

            {/* Categories container */}
            <div 
              ref={categoryScrollRef}
              className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar py-3 px-8 sm:px-10 w-full scroll-smooth"
            >
              {image2Data.categories.map((cat, idx) => (
                <div
                  key={cat.name}
                  onClick={() => {
                    sound.playPop();
                    setActiveCategoryIdx(idx);
                    const el = document.getElementById('crunch-menu');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex flex-col items-center flex-shrink-0 group cursor-pointer"
                >
                  <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden p-1 border-2 transition-all duration-300 ${
                    activeCategoryIdx === idx
                      ? 'border-orange-500 glow-orange scale-110 shadow-2xl'
                      : 'border-white/10 hover:border-orange-400/60 group-hover:scale-105'
                  }`}>
                    <img 
                      src={cat.image} 
                      alt={cat.name} 
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <span className={`mt-2.5 text-xs font-bold tracking-wider transition-colors ${
                    activeCategoryIdx === idx ? 'text-orange-400 font-extrabold' : 'text-gray-300 group-hover:text-white'
                  }`}>
                    {cat.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Scroll Right */}
            <button
              onClick={() => scrollCategories('right')}
              className="absolute -right-2 sm:-right-4 z-20 w-10 h-10 rounded-full bg-black/90 border border-orange-500/50 text-orange-400 hover:bg-orange-500 hover:text-black flex items-center justify-center transition-all cursor-pointer shadow-xl hover:scale-110 active:scale-90"
              aria-label="Scroll right"
            >
              <ChevronRight size={20} />
            </button>

          </div>
        </div>
      </section>

    </div>
  );
}
