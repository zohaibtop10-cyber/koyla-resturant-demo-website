import React, { useState } from 'react';
import { ArrowRight, UtensilsCrossed, Flame, Salad, Cookie, Coffee, Cake } from 'lucide-react';
import { lumiereData } from '../../data/restaurantData';

export default function ExploreMenuSection({ onSelectCategory }) {
  const [selectedCat, setSelectedCat] = useState('PASTA');

  const iconMap = {
    Utensils: UtensilsCrossed,
    Flame: Flame,
    Salad: Salad,
    Cookie: Cookie,
    Coffee: Coffee,
    Cake: Cake
  };

  return (
    <section className="py-14 md:py-20 bg-[#07070a] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              <span className="text-white font-serif">EXPLORE</span>{' '}
              <span className="text-amber-400 font-serif">OUR MENU</span>
            </h2>
          </div>

          <a
            href="#menu"
            className="group flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400 hover:text-amber-300 transition-colors"
          >
            <span>VIEW ALL MENU</span>
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        {/* Circular Categories Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 md:gap-4 justify-items-center">
          {lumiereData.categories.map((cat) => {
            const isSelected = selectedCat === cat.name;
            const IconComponent = iconMap[cat.icon] || UtensilsCrossed;

            return (
              <div
                key={cat.id}
                onClick={() => {
                  setSelectedCat(cat.name);
                  if (onSelectCategory) onSelectCategory(cat.name);
                }}
                className="flex flex-col items-center group cursor-pointer"
              >
                {/* Circular Icon with Neon Glow Ring */}
                <div className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center transition-all duration-300 transform group-hover:scale-105 ${
                  isSelected 
                    ? 'border-2 border-red-500 glow-circle-active bg-[#1a0f0f]' 
                    : 'border-2 border-red-900/60 hover:border-amber-500/80 bg-[#121217]'
                }`}>
                  
                  {/* Inner subtle glow */}
                  <div className="absolute inset-1.5 rounded-full border border-amber-500/20 group-hover:border-amber-500/40 pointer-events-none" />

                  <div className="flex flex-col items-center text-center p-2 z-10">
                    <span className={`font-serif font-black tracking-wider text-xs sm:text-sm uppercase transition-colors ${
                      isSelected ? 'text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]' : 'text-gray-200 group-hover:text-amber-400'
                    }`}>
                      {cat.name}
                    </span>
                  </div>

                  {/* Pulsing ring on active */}
                  {isSelected && (
                    <div className="absolute -inset-1 rounded-full border border-amber-500/30 animate-pulse pointer-events-none" />
                  )}
                </div>

                {/* Bottom label */}
                <span className={`mt-3 text-xs font-bold tracking-widest uppercase transition-colors ${
                  isSelected ? 'text-amber-400' : 'text-gray-400 group-hover:text-white'
                }`}>
                  {cat.name}
                </span>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
