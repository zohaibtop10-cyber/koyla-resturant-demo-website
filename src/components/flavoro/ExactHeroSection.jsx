import React, { useState } from 'react';
import { Utensils, Calendar, ChevronRight, Sparkles } from 'lucide-react';
import HeroParticles from './HeroParticles';
import FloatingHerbs from './FloatingHerbs';
import { sound } from '../../utils/audio';

export default function ExactHeroSection({ onOpenReserve, onOpenCart, cartCount }) {
  const [activeNav, setActiveNav] = useState('Home');
  const [activeSlide, setActiveSlide] = useState(0);

  const heroSlides = [
    {
      id: 0,
      title: "Roasted Herb Chicken & Fettuccine",
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85",
      tag: "Chef's Sizzling Skillet"
    },
    {
      id: 1,
      title: "Wood-Fired Truffle Margherita",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85",
      tag: "Stone-Baked Neapolitan"
    },
    {
      id: 2,
      title: "Royal Gourmet Crunch Burger",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",
      tag: "Crispy Fried Patty"
    },
    {
      id: 3,
      title: "Golden Dum Biryani Platter",
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=85",
      tag: "Slow-Cooked Dum Spices"
    }
  ];

  const navItems = [
    "Home",
    "Menu",
    "Gallery",
    "About",
    "Contact Us",
    "Blog",
    "Chef"
  ];

  const handleNavClick = (item) => {
    sound.playPop();
    setActiveNav(item);
    if (item === 'Menu') {
      const el = document.getElementById('crunch-menu');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (item === 'About' || item === 'Chef' || item === 'Gallery') {
      const el = document.getElementById('about-team');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (item === 'Contact Us') {
      const el = document.getElementById('contact');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full overflow-hidden bg-[#080505] font-sans selection:bg-[#ff7a00] selection:text-black">
      
      {/* =========================================================================
          1. EXACT NAVBAR FROM GIVEN IMAGE
      ========================================================================= */}
      <header className="relative z-40 w-full bg-[#080505]/95 backdrop-blur-xl border-b border-white/5 py-4 px-4 sm:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo on Left: Chef Hat + Fork/Knife + "Flavoro" script + "• RESTAURANT •" */}
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 cursor-pointer group"
          >
            {/* Chef Hat with Fork & Knife Icon in Golden Amber */}
            <div className="text-[#f59e0b] flex flex-col items-center justify-center flex-shrink-0">
              <svg width="34" height="34" viewBox="0 0 100 100" fill="none" className="transform group-hover:scale-105 transition-transform">
                {/* Chef Hat */}
                <path 
                  d="M30,55 C20,55 15,40 25,30 C20,18 40,10 50,22 C60,10 80,18 75,30 C85,40 80,55 70,55 Z" 
                  fill="#f59e0b" 
                />
                <rect x="28" y="55" width="44" height="6" rx="2" fill="#d97706" />
                {/* Fork and Knife */}
                <path d="M38,65 L38,88 M35,65 L35,74 M41,65 L41,74 M35,74 Q38,78 41,74" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M62,65 L62,88 M58,65 Q62,75 62,88 M58,65 Q63,65 62,75" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>

            {/* Brand Typography */}
            <div className="flex flex-col text-left">
              <span className="font-['Dancing_Script'] text-3xl sm:text-4xl font-bold text-white tracking-wide leading-none group-hover:text-[#ff7a00] transition-colors">
                Flavoro
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[9px] uppercase tracking-[0.28em] text-[#d4d4d8] font-bold">
                  • RESTAURANT •
                </span>
              </div>
            </div>
          </div>

          {/* Center Navigation Links from Given Image */}
          <nav className="hidden lg:flex items-center space-x-8 text-sm font-medium tracking-wide">
            {navItems.map((item) => {
              const isActive = activeNav === item;
              return (
                <button
                  key={item}
                  onClick={() => handleNavClick(item)}
                  className={`relative py-1.5 transition-colors cursor-pointer ${
                    isActive 
                      ? 'text-[#ff7a00] font-bold drop-shadow-[0_0_10px_rgba(255,122,0,0.6)]' 
                      : 'text-gray-200 hover:text-[#ff7a00]'
                  }`}
                >
                  <span>{item}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-[#ff7a00] rounded-full shadow-[0_0_8px_rgba(255,122,0,0.8)]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action: [Book a Table] Orange Pill Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sound.playChime();
                onOpenReserve();
              }}
              className="bg-[#ff7a00] hover:bg-[#e66e00] text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-lg shadow-orange-600/30 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Calendar size={15} className="stroke-[2.5]" />
              <span>Book a Table</span>
            </button>
          </div>

        </div>
      </header>

      {/* =========================================================================
          2. NEW GENERATED CINEMATIC HERO BACKGROUND WITH ADVANCED TYPOGRAPHY
      ========================================================================= */}
      <section className="relative min-h-[620px] sm:min-h-[680px] lg:min-h-[720px] w-full flex items-center overflow-hidden">
        
        {/* Brand New Generated Background Image (Pristine clean dark background + right platter) */}
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center z-0 pointer-events-none"
          style={{
            backgroundImage: "url('/images/generated/flavoro_hero_cinematic.jpg')",
            backgroundPosition: "center right",
          }}
        />

        {/* Ambient Dark Gradients for Maximum Contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080505] via-[#080505]/85 to-transparent z-1 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070505] via-transparent to-[#070505]/40 z-1 pointer-events-none" />

        {/* Real-time Dynamic Canvas Particles: Golden Bokeh Orbs & Fiery Embers */}
        <HeroParticles />

        {/* Floating 3D Basil Leaves from Given Image */}
        <FloatingHerbs />

        {/* Main Hero Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-14 md:py-20 w-full z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Content Column (7 Cols on desktop) */}
            <div className="lg:col-span-7 space-y-6 text-left max-w-2xl">
              
              {/* Refined Handwritten Script Accent: "Good Food, Good Mood ♡" */}
              <div className="flex items-center gap-2">
                <span className="font-['Dancing_Script'] text-3xl sm:text-4xl text-[#f59e0b] drop-shadow-[0_0_12px_rgba(245,158,11,0.6)] font-bold tracking-wide">
                  Good Food, Good Mood ♡
                </span>
              </div>

              {/* Redesigned High-Impact Editorial Typography:
                  Line 1: "Delicious Food" (in monumental bold serif)
                  Line 2: "Made with Love ♡" (in flowing golden-orange calligraphy)
              */}
              <div className="space-y-1">
                <h1 className="font-['Playfair_Display'] text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white tracking-tight leading-[0.95] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
                  Delicious Food
                </h1>
                
                <div className="font-['Dancing_Script'] text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-transparent bg-clip-text bg-gradient-to-r from-[#ff7a00] via-[#fbbf24] to-[#f59e0b] font-bold leading-[1.05] tracking-normal drop-shadow-[0_0_30px_rgba(255,122,0,0.6)] mt-2 flex items-center gap-3">
                  <span>Made with Love</span>
                  <span className="text-white text-5xl sm:text-6xl md:text-7xl font-light drop-shadow">♡</span>
                </div>
              </div>

              {/* Description Paragraph with Left Orange Vertical Accent Bar */}
              <div className="flex items-start gap-4 pt-1">
                <span className="w-[3.5px] self-stretch min-h-[46px] bg-[#ff7a00] rounded-full flex-shrink-0 shadow-[0_0_12px_rgba(255,122,0,0.9)]" />
                <p className="font-['Outfit'] text-sm sm:text-base text-gray-200 font-normal leading-relaxed max-w-lg">
                  Experience the perfect blend of taste, quality, and happiness in every bite.
                </p>
              </div>

              {/* Dual Action Buttons from Image:
                  [🍽️ Explore Menu] in solid orange pill
                  [📅 Book a Table] in dark translucent pill with white border
              */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                
                {/* 1. Explore Menu Button */}
                <button
                  onClick={() => {
                    sound.playPop();
                    const el = document.getElementById('crunch-menu');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-gradient-to-r from-[#ff7a00] to-[#ff9100] hover:from-[#ff5500] hover:to-[#ffa233] text-white font-extrabold text-xs sm:text-sm px-8 py-4 rounded-full shadow-xl shadow-orange-600/40 flex items-center gap-2.5 transition-all transform hover:scale-105 active:scale-95 cursor-pointer font-['Outfit'] tracking-wide"
                >
                  <Utensils size={17} className="stroke-[2.5]" />
                  <span>Explore Menu</span>
                </button>

                {/* 2. Book a Table Button */}
                <button
                  onClick={() => {
                    sound.playChime();
                    onOpenReserve();
                  }}
                  className="bg-black/60 hover:bg-white/10 text-white font-bold text-xs sm:text-sm px-8 py-4 rounded-full border border-white/40 hover:border-white flex items-center gap-2.5 transition-all transform hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md font-['Outfit'] tracking-wide"
                >
                  <Calendar size={17} className="text-white" />
                  <span>Book a Table</span>
                </button>

              </div>

            </div>

            {/* Right Column (5 Cols): Interactive Carousel Dots Below Sizzling Platter */}
            <div className="lg:col-span-5 relative flex flex-col items-center justify-end min-h-[300px] sm:min-h-[420px]">
              
              {/* Responsive Food Platter for smaller screens */}
              <div className="lg:hidden relative w-72 sm:w-84 h-72 sm:h-84 rounded-full overflow-hidden border-4 border-orange-500/40 shadow-2xl mx-auto my-4">
                <img 
                  src={heroSlides[activeSlide].image} 
                  alt={heroSlides[activeSlide].title} 
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                />
              </div>

              {/* 4 Interactive Carousel Dots from Image (Positioned under the plate) */}
              <div className="mt-auto lg:mt-72 flex items-center space-x-2.5 bg-black/80 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md z-30 shadow-2xl">
                {heroSlides.map((_, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => {
                      sound.playPop();
                      setActiveSlide(idx);
                    }}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      activeSlide === idx 
                        ? 'w-7 bg-[#ff7a00] shadow-[0_0_12px_rgba(255,122,0,0.9)]' 
                        : 'w-2.5 bg-gray-500/60 hover:bg-gray-300'
                    }`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>

            </div>

          </div>
        </div>

      </section>

      {/* =========================================================================
          3. CATEGORIES CAROUSEL STRIP (Seamless continuation below Hero)
      ========================================================================= */}
      <section className="py-8 bg-[#070505] border-t border-b border-white/5 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-center gap-6 sm:gap-10 overflow-x-auto no-scrollbar py-2">
            {[
              { name: "Pizza", img: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=250&q=80" },
              { name: "Biryani", img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=250&q=80" },
              { name: "Burgers", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=250&q=80" },
              { name: "Cakes", img: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=250&q=80" },
              { name: "Fast Food", img: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=250&q=80" },
              { name: "Rice Dishes", img: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=250&q=80" },
              { name: "Bangladeshi", img: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=250&q=80" }
            ].map((cat, i) => (
              <div 
                key={cat.name}
                onClick={() => {
                  sound.playPop();
                  const el = document.getElementById('crunch-menu');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex flex-col items-center flex-shrink-0 cursor-pointer group"
              >
                <div className={`w-18 h-18 sm:w-20 sm:h-20 rounded-full overflow-hidden p-1 border-2 transition-all duration-300 ${
                  i === 0 
                    ? 'border-[#ff7a00] shadow-[0_0_15px_rgba(255,122,0,0.5)] scale-105' 
                    : 'border-white/10 hover:border-[#ff7a00]/60 group-hover:scale-105'
                }`}>
                  <img src={cat.img} alt={cat.name} className="w-full h-full object-cover rounded-full" />
                </div>
                <span className={`text-xs mt-2 font-bold tracking-wider ${
                  i === 0 ? 'text-[#ff7a00]' : 'text-gray-300 group-hover:text-white'
                }`}>
                  {cat.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
