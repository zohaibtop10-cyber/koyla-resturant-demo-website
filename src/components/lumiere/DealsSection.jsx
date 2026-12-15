import React from 'react';
import { ArrowRight, Tag, Flame, Sparkles } from 'lucide-react';
import { lumiereData } from '../../data/restaurantData';

export default function DealsSection({ onAddToCart }) {
  return (
    <section id="deals" className="py-12 md:py-16 bg-[#0a0a0e] border-y border-white/5 relative overflow-hidden">
      {/* Subtle accent glow */}
      <div className="absolute -left-20 top-1/2 -translate-y-1/2 w-64 h-64 bg-red-600/10 rounded-full blur-[90px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          
          {/* Section Info (Left) */}
          <div className="lg:max-w-xs space-y-3 text-center lg:text-left flex-shrink-0">
            <span className="text-[10px] uppercase tracking-widest font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
              Limited Time Combos
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase leading-tight font-serif">
              SUPER SAVER <span className="text-red-500">DEALS!</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-300">
              Enjoy our exclusive combos & save more. Hand-matched gourmet pairings.
            </p>
            <div className="pt-2">
              <button 
                onClick={() => alert("Showing all available super saver combos!")}
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg shadow-md shadow-red-900/30 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>VIEW ALL DEALS</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          {/* Deals Cards Row (Right) */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5 w-full">
            {lumiereData.deals.map((deal) => (
              <div
                key={deal.id}
                className="group relative bg-[#121218] rounded-xl border border-white/10 hover:border-amber-500/40 p-3.5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-bold tracking-wider text-red-400 bg-red-950/60 border border-red-500/30 px-2 py-0.5 rounded">
                    {deal.badge}
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">
                    {deal.tag}
                  </span>
                </div>

                {/* Deal Image */}
                <div className="relative w-full h-32 rounded-lg overflow-hidden my-1 bg-black/40">
                  <img
                    src={deal.image}
                    alt={deal.title}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                  
                  {/* Price Tag Overlay */}
                  <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm border border-amber-500/40 px-2.5 py-1 rounded text-right">
                    <span className="text-[9px] block text-gray-400 leading-none">Starting from</span>
                    <span className="text-sm font-black text-amber-400 font-serif leading-tight">₹{deal.price}</span>
                  </div>
                </div>

                {/* Deal Title */}
                <div className="mt-2 text-left">
                  <h3 className="font-extrabold text-sm text-white tracking-wide uppercase">
                    {deal.title}
                  </h3>
                </div>

                <button
                  onClick={() => onAddToCart({
                    id: deal.id,
                    name: deal.title,
                    price: deal.price,
                    image: deal.image,
                    quantity: 1
                  })}
                  className="mt-3 w-full py-1.5 bg-[#1b1b24] hover:bg-amber-500 hover:text-black text-gray-200 text-xs font-bold rounded-lg border border-white/10 hover:border-amber-500 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Tag size={12} />
                  <span>Claim Combo</span>
                </button>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
