import React from 'react';
import { X, Star, Clock, Flame, ShieldAlert, ShoppingBag, Plus } from 'lucide-react';

export default function DishDetailModal({ dish, isOpen, onClose, onAddToCart }) {
  if (!isOpen || !dish) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/85 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-[#111116] border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden z-10 text-white animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 bg-black/60 text-gray-300 hover:text-white p-2 rounded-full border border-white/10 backdrop-blur-sm transition-all"
        >
          <X size={18} />
        </button>

        {/* Dish Hero Image */}
        <div className="relative h-64 w-full overflow-hidden bg-black">
          <img 
            src={dish.image} 
            alt={dish.name}
            className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111116] via-[#111116]/30 to-transparent" />
          
          {/* Badge */}
          {dish.badge && (
            <span className={`absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg ${dish.badgeColor || 'bg-red-600 text-white'}`}>
              {dish.badge}
            </span>
          )}

          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
            <div>
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">{dish.category || 'Specialty'}</span>
              <h3 className="font-serif text-2xl font-bold text-white">{dish.name}</h3>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-amber-400 font-serif">₹{dish.price}</span>
            </div>
          </div>
        </div>

        {/* Dish Content */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-300 leading-relaxed">
            {dish.description} Crafted fresh using our master culinary recipe, high-heat artisanal ovens, and the finest organic farm herbs for an indelible gourmet impression.
          </p>

          {/* Metrics */}
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/10">
            <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/5 text-center">
              <div className="flex items-center text-amber-400 text-xs font-bold gap-1">
                <Star size={13} className="fill-amber-400" />
                <span>5.0</span>
              </div>
              <span className="text-[11px] text-gray-400 mt-0.5">Rating</span>
            </div>

            <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/5 text-center">
              <div className="flex items-center text-orange-400 text-xs font-bold gap-1">
                <Clock size={13} />
                <span>{dish.prepTime || '15 min'}</span>
              </div>
              <span className="text-[11px] text-gray-400 mt-0.5">Prep Time</span>
            </div>

            <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/5 text-center">
              <div className="flex items-center text-red-400 text-xs font-bold gap-1">
                <Flame size={13} />
                <span>{dish.spicyLevel ? `${dish.spicyLevel}/3 Heat` : 'Mild'}</span>
              </div>
              <span className="text-[11px] text-gray-400 mt-0.5">Spiciness</span>
            </div>
          </div>

          {/* Chef's Guarantee */}
          <div className="bg-[#181822] p-3 rounded-xl border border-white/5 text-xs text-gray-300 flex items-center gap-3">
            <span className="text-xl">👨‍🍳</span>
            <span>Made fresh to order with pure butter, virgin olive oil & authentic spices.</span>
          </div>

          {/* Add to Cart button */}
          <button
            onClick={() => {
              onAddToCart(dish);
              onClose();
            }}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
          >
            <ShoppingBag size={18} />
            <span>Add to Order • ₹{dish.price}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
