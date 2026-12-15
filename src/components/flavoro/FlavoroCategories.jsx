import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../../data/flavoroData';

export default function FlavoroCategories({ onSelectCategory }) {
  const carouselRef = useRef(null);

  const scroll = (offset) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <section id="categories" className="relative py-7 bg-obsidian-950 border-t border-white/[0.04]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center">
          
          {/* Scroll Left Button */}
          <button
            onClick={() => scroll(-240)}
            className="absolute -left-3 sm:-left-5 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-obsidian-850/90 border border-white/15 hover:border-tangerine-500 text-stone-300 hover:text-white flex items-center justify-center transition shadow-lg active:scale-95 cursor-pointer"
            aria-label="Previous Categories"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Carousel Track */}
          <div
            ref={carouselRef}
            className="flex items-center gap-6 sm:gap-9 overflow-x-auto no-scrollbar py-3 px-6 sm:px-8 w-full scroll-smooth"
          >
            {CATEGORIES.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => onSelectCategory(cat)}
                className="group flex flex-col items-center shrink-0 focus:outline-none cursor-pointer"
              >
                {/* Round Food Thumbnail Container */}
                <div className="w-[74px] h-[74px] sm:w-[86px] sm:h-[86px] rounded-full p-[3px] bg-white shadow-[0_10px_24px_rgba(0,0,0,0.65)] group-hover:shadow-orange-glow group-hover:bg-tangerine-400 transition-all duration-300 group-hover:-translate-y-1.5">
                  <div className="w-full h-full rounded-full overflow-hidden bg-obsidian-900">
                    <img
                      src={cat.img}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-115 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Brushed Ribbon Label Underneath */}
                <div className="category-brush-pill mt-2 px-3.5 py-0.5 border border-tangerine-500/15 group-hover:border-tangerine-500/60 transition">
                  <span className="font-brand text-sm sm:text-[15px] text-[#f5efe6] group-hover:text-golden-400 transition whitespace-nowrap">
                    {cat.name}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Scroll Right Button */}
          <button
            onClick={() => scroll(240)}
            className="absolute -right-3 sm:-right-5 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-obsidian-850/90 border border-white/15 hover:border-tangerine-500 text-stone-300 hover:text-white flex items-center justify-center transition shadow-lg active:scale-95 cursor-pointer"
            aria-label="Next Categories"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
