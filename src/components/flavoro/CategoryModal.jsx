import React from 'react';
import { X } from 'lucide-react';

export default function CategoryModal({ category, onClose, onAddToCart }) {
  if (!category) return null;

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl bg-obsidian-900 border border-white/15 p-6 sm:p-8 shadow-2xl max-h-[85vh] overflow-y-auto no-scrollbar">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div>
            <span className="font-script text-lg text-tangerine-400">Flavoro Menu Collection</span>
            <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-white">
              {category.name} Specialties
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label="Close category modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dish Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {category.dishes.map((dish) => (
            <div
              key={dish.id}
              className="group rounded-2xl bg-obsidian-850 border border-white/10 hover:border-tangerine-500/60 overflow-hidden flex flex-col justify-between transition-all hover:-translate-y-1"
            >
              <div className="h-36 overflow-hidden">
                <img
                  src={dish.img}
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">{dish.name}</h4>
                  <p className="text-xs font-extrabold text-golden-400 mt-0.5">{dish.priceDisplay}</p>
                </div>
                <button
                  onClick={() => onAddToCart(dish)}
                  className="px-3.5 py-2 rounded-full bg-tangerine-500 hover:bg-tangerine-400 text-obsidian-950 text-xs font-extrabold shrink-0 transition active:scale-95 cursor-pointer"
                >
                  Add to Order
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
