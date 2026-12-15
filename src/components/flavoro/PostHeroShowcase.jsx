import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  ChefHat,
  Timer,
  Award,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { CATEGORIES } from '../../data/flavoroData';
import { sound } from '../../utils/audio';
import SpecialOfferBanner from './SpecialOfferBanner';

// Warm Obsidian & Honey-Gold Jagged Brushstroke SVG Ribbon for Category Cards
function CategoryBrushRibbon({ children }) {
  return (
    <div className="relative -mt-4 z-20 flex items-center justify-center">
      <svg
        className="w-32 md:w-36 h-9 drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]"
        viewBox="0 0 160 42"
        fill="none"
        preserveAspectRatio="none"
      >
        {/* Warm Obsidian-Espresso Jagged Brush Banner with Amber Rim */}
        <path
          d="M6 8 C25 2, 80 5, 154 3 C158 14, 156 26, 152 38 C120 40, 50 37, 8 40 C4 28, 5 18, 6 8 Z"
          fill="#1B1613"
        />
        <path
          d="M3 10 C30 5, 90 7, 157 6 C155 18, 153 28, 149 35 C115 37, 45 35, 12 37 C6 28, 4 19, 3 10 Z"
          fill="#251E1A"
          stroke="#FF5500"
          strokeWidth="0.8"
          strokeOpacity="0.4"
          opacity="0.95"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-['Playfair_Display',serif] italic font-semibold text-[#F8B12C] text-sm md:text-base tracking-wide drop-shadow pointer-events-none">
        {children}
      </span>
    </div>
  );
}

// Special Offer Amber Brush Tag
function SpecialOfferTag() {
  return (
    <div className="inline-block transform -rotate-3 mb-1">
      <div className="relative px-4 py-1.5 flex items-center justify-center">
        <svg
          className="absolute inset-0 w-full h-full drop-shadow-md"
          viewBox="0 0 140 38"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M5 8 C30 3, 85 5, 135 4 C138 15, 136 26, 132 34 C100 36, 40 34, 6 35 C3 25, 4 16, 5 8 Z"
            fill="#F5A623"
          />
        </svg>
        <span className="relative z-10 font-serif italic font-extrabold text-[#1a0f03] text-xs sm:text-sm tracking-wider uppercase">
          Special Offer
        </span>
      </div>
    </div>
  );
}

// Minimalist Golden Flame/Sparkle Doodle
function FlameSparkleDoodle({ className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#F5A623" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 2c.5 2 2 3.5 3.5 4.5 1.8 1.2 2.5 3 2.5 5 0 4-3 7-6 7s-6-3-6-7c0-2 .7-3.8 2.5-5C10 5.5 11.5 4 12 2z" />
      <path d="M12 12c.5 1 1.2 1.5 1.5 2 .5.8.5 1.5 0 2-.6.7-1.5.7-2 0s-.5-1.2 0-2c.3-.5 1-1 1.5-2z" fill="#F5A623" />
    </svg>
  );
}

// Rising Steam Wisps
function SteamWisps() {
  return (
    <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-24 h-16 pointer-events-none opacity-40">
      <svg viewBox="0 0 100 80" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" className="w-full h-full">
        <path d="M30 70 Q 20 45, 35 25 T 30 5" strokeDasharray="4 6" opacity="0.6" />
        <path d="M50 75 Q 40 50, 55 30 T 48 10" strokeDasharray="4 6" opacity="0.8" />
        <path d="M70 70 Q 60 45, 75 25 T 70 5" strokeDasharray="4 6" opacity="0.6" />
      </svg>
    </div>
  );
}

export default function PostHeroShowcase({ onSelectCategory, onOrderWithPromo, cms }) {
  const carouselRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState(null);

  const scrollCarousel = (offset) => {
    sound.playPop();
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  // 7 Food Categories from specification
  const categoriesList = [
    {
      name: 'Pizza',
      img: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Biryani',
      img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Burgers',
      img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Cakes',
      img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Fast Food',
      img: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Rice Dishes',
      img: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Healthy',
      img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80',
    },
  ];

  const handleCategoryClick = (cat) => {
    sound.playPop();
    setActiveCategory(cat.name);
    if (onSelectCategory) {
      onSelectCategory(cat);
    } else {
      const el = document.getElementById('special-menu');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="post-hero-showcase" className="relative bg-[#070504] text-white overflow-hidden py-10 sm:py-14 select-none">
      
      {/* Upper Subtle Dark-to-Black Vertical Transition from Hero */}
      <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-[#120F0D] via-[#0A0807] to-[#070504] pointer-events-none" />

      {/* Floating Gourmet Culinary Food Accents in Background */}
      <div className="absolute top-6 left-8 w-10 h-10 pointer-events-none opacity-80 filter blur-[0.5px] drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)] z-0">
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full rotate-[-25deg]">
          <path d="M12 46C14 22 34 10 54 12C52 34 38 50 12 46Z" fill="#22C55E" />
          <path d="M16 42C24 30 36 22 50 16" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </svg>
      </div>

      <div className="absolute top-12 right-12 w-8 h-8 pointer-events-none opacity-75 filter blur-[0.8px] drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)] z-0">
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full rotate-[35deg]">
          <path d="M12 46C14 22 34 10 54 12C52 34 38 50 12 46Z" fill="#16A34A" />
        </svg>
      </div>

      {/* Tiny floating red chili pepper accent */}
      <div className="absolute bottom-16 left-6 w-8 h-8 pointer-events-none opacity-85 filter drop-shadow-[0_6px_12px_rgba(0,0,0,0.9)] z-0 rotate-[-15deg]">
        <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
          <path d="M26 6C22 5 16 8 12 14C8 20 6 26 6 27C6 27 12 26 18 21C24 16 27 10 26 6Z" fill="#EF4444" />
          <path d="M26 6C28 4 30 5 30 5" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        
        {/* =========================================================================
            TIER 1: CIRCULAR CATEGORY CAROUSEL (CategoryCarousel - Arrow Keys Removed)
        ========================================================================= */}
        <div className="relative flex items-center justify-center">
          
          {/* Smooth Scrollable Container with 7 Circular Category Cards (No clunky arrows) */}
          <div
            ref={carouselRef}
            className="flex items-center justify-start lg:justify-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar py-3 px-2 w-full scroll-smooth snap-x snap-mandatory"
          >
            {categoriesList.map((cat, idx) => {
              const isActive = activeCategory === cat.name;

              // Decorative food badges
              const badges = ['⭐ Chef Pick', '🔥 Bestseller', '⚡ Popular', '✨ Gourmet', '🍕 Stone-Baked', '🍚 Aromatic', '🥗 Fresh Daily'];
              const badge = badges[idx % badges.length];

              return (
                <div
                  key={cat.name}
                  onClick={() => handleCategoryClick(cat)}
                  className="group flex flex-col items-center shrink-0 cursor-pointer snap-center focus:outline-none relative"
                >
                  {/* Subtle Floating Food Quality Badge */}
                  <span className="absolute -top-2 z-20 px-2 py-0.5 rounded-full bg-[#120F0D]/90 border border-[#F8B12C]/40 text-[#F8B12C] text-[9px] font-bold tracking-wider uppercase shadow-md backdrop-blur-sm group-hover:scale-105 transition-transform">
                    {badge}
                  </span>

                  {/* Circular Food Photo */}
                  <div
                    className={`w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-2 border-[#FF5500]/70 relative z-10 transition-all duration-300 group-hover:scale-105 shadow-[0_0_24px_rgba(255,85,0,0.3)] ${
                      isActive ? 'ring-4 ring-[#FF5500] shadow-[0_0_30px_rgba(255,85,0,0.65)] scale-105' : ''
                    }`}
                  >
                    <img
                      src={cat.img}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-115 transition-transform duration-700"
                    />
                    {/* Inner subtle vignette */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Bottom Overlapping Warm Obsidian Jagged Brush Ribbon */}
                  <CategoryBrushRibbon>
                    {cat.name}
                  </CategoryBrushRibbon>
                </div>
              );
            })}
          </div>

        </div>

        {/* =========================================================================
            TIER 2: 5-ITEM VALUE PROPOSITION BAR (TrustFeatureStrip in Flavoro Orange)
        ========================================================================= */}
        <div className="bg-[#0F0B08]/95 border border-white/10 rounded-2xl py-4 sm:py-5 px-4 sm:px-6 shadow-[0_12px_35px_rgba(0,0,0,0.65)]">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-white/10 items-center">
            
            {/* Item 1: Fresh Ingredients */}
            <div className="flex items-center justify-center gap-2.5 py-2.5 lg:py-0 px-2 group cursor-pointer">
              <Leaf className="text-[#FF5500] w-5 h-5 shrink-0 stroke-[2.2] group-hover:scale-110 drop-shadow-[0_0_8px_rgba(255,85,0,0.6)] transition-all" />
              <span className="font-sans text-xs md:text-sm font-black tracking-wider uppercase text-white group-hover:text-[#FF5500] whitespace-nowrap transition-colors">
                FRESH INGREDIENTS
              </span>
            </div>

            {/* Item 2: Expertly Baked */}
            <div className="flex items-center justify-center gap-2.5 py-2.5 lg:py-0 px-2 group cursor-pointer">
              <ChefHat className="text-[#FFA000] w-5 h-5 shrink-0 stroke-[2.2] group-hover:scale-110 drop-shadow-[0_0_8px_rgba(255,164,56,0.6)] transition-all" />
              <span className="font-sans text-xs md:text-sm font-black tracking-wider uppercase text-white group-hover:text-[#FFA000] whitespace-nowrap transition-colors">
                EXPERTLY BAKED
              </span>
            </div>

            {/* Item 3: Fast Delivery */}
            <div className="flex items-center justify-center gap-2.5 py-2.5 lg:py-0 px-2 group cursor-pointer">
              <Timer className="text-[#FF5500] w-5 h-5 shrink-0 stroke-[2.2] group-hover:scale-110 drop-shadow-[0_0_8px_rgba(255,85,0,0.6)] transition-all" />
              <span className="font-sans text-xs md:text-sm font-black tracking-wider uppercase text-white group-hover:text-[#FF5500] whitespace-nowrap transition-colors">
                FAST DELIVERY
              </span>
            </div>

            {/* Item 4: Best Quality */}
            <div className="flex items-center justify-center gap-2.5 py-2.5 lg:py-0 px-2 group cursor-pointer">
              <Award className="text-[#FFA000] w-5 h-5 shrink-0 stroke-[2.2] group-hover:scale-110 drop-shadow-[0_0_8px_rgba(255,164,56,0.6)] transition-all" />
              <span className="font-sans text-xs md:text-sm font-black tracking-wider uppercase text-white group-hover:text-[#FFA000] whitespace-nowrap transition-colors">
                BEST QUALITY
              </span>
            </div>

            {/* Item 5: Secure Payment */}
            <div className="flex items-center justify-center gap-2.5 py-2.5 lg:py-0 px-2 col-span-2 sm:col-span-1 group cursor-pointer">
              <ShieldCheck className="text-[#FF5500] w-5 h-5 shrink-0 stroke-[2.2] group-hover:scale-110 drop-shadow-[0_0_8px_rgba(255,85,0,0.6)] transition-all" />
              <span className="font-sans text-xs md:text-sm font-black tracking-wider uppercase text-white group-hover:text-[#FF5500] whitespace-nowrap transition-colors">
                SECURE PAYMENT
              </span>
            </div>

          </div>
        </div>

        {/* =========================================================================
            TIER 3: POP-OUT SPECIAL OFFER PROMOTIONAL BANNER (SpecialOfferBanner)
        ========================================================================= */}
        <SpecialOfferBanner
          onOrder={onOrderWithPromo}
          className="mt-6 md:mt-10 !px-0"
          cms={cms}
        />

      </div>
    </section>
  );
}

export { CategoryBrushRibbon, SpecialOfferTag, FlameSparkleDoodle };
