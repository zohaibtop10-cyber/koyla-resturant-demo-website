import React, { useState } from 'react';
import { Star, ArrowRight, Plus, Eye } from 'lucide-react';
import { lumiereData } from '../../data/restaurantData';

export default function PopularCreations({ onAddToCart, onSelectDish }) {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const filters = ['ALL', 'PASTA', 'MAINS', 'DESSERTS', 'BEVERAGES'];

  const filteredDishes = activeFilter === 'ALL'
    ? lumiereData.popularCreations
    : lumiereData.popularCreations.filter(d => d.category.toUpperCase() === activeFilter);

  return (
    <section id="menu" className="py-14 md:py-20 bg-[#07070a] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-bold tracking-[0.25em] text-red-500 uppercase">
                Handcrafted Daily
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              <span className="text-red-500 font-serif">POPULAR</span>{' '}
              <span className="text-amber-400 font-serif">CREATIONS</span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Filter tags */}
            <div className="hidden md:flex items-center space-x-1.5 bg-[#14141c] p-1 rounded-full border border-white/5">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                    activeFilter === f
                      ? 'bg-amber-500 text-black shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* View All Dishes Link */}
            <button
              onClick={() => setActiveFilter('ALL')}
              className="group flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400 hover:text-amber-300 transition-colors ml-auto md:ml-0"
            >
              <span>VIEW ALL DISHES</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5">
          {filteredDishes.map((dish) => (
            <div
              key={dish.id}
              className="group relative bg-[#121217] rounded-2xl border border-white/5 hover:border-amber-500/40 p-3.5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.8)] card-hover-effect"
            >
              {/* Badge */}
              <div className="flex justify-between items-start mb-2">
                <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider ${dish.badgeColor}`}>
                  {dish.badge}
                </span>

                <button
                  onClick={() => onSelectDish(dish)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-opacity"
                  title="Quick View"
                >
                  <Eye size={12} />
                </button>
              </div>

              {/* Food Image (Circular, Delicious) */}
              <div 
                className="relative w-28 h-28 sm:w-32 sm:h-32 mx-auto my-1 rounded-full overflow-hidden border-2 border-amber-500/20 group-hover:border-amber-500/60 transition-colors shadow-md cursor-pointer"
                onClick={() => onSelectDish(dish)}
              >
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Title & Description */}
              <div className="mt-3 text-center">
                <h3 
                  onClick={() => onSelectDish(dish)}
                  className="font-bold text-xs sm:text-sm text-white tracking-wide uppercase hover:text-amber-400 transition-colors cursor-pointer truncate"
                  title={dish.name}
                >
                  {dish.name}
                </h3>
                <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 h-7 leading-tight">
                  {dish.description}
                </p>

                {/* Star Rating */}
                <div className="flex items-center justify-center gap-0.5 mt-2 text-amber-400">
                  {[...Array(dish.rating)].map((_, i) => (
                    <Star key={i} size={11} className="fill-amber-400" />
                  ))}
                </div>

                {/* Price */}
                <div className="mt-2 text-sm sm:text-base font-extrabold text-white">
                  ₹{dish.price}
                </div>
              </div>

              {/* Order Now Button */}
              <div className="mt-3 pt-1">
                <button
                  onClick={() => onAddToCart(dish)}
                  className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-black font-extrabold text-xs uppercase tracking-wider rounded-lg shadow-sm hover:shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>ORDER NOW</span>
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
