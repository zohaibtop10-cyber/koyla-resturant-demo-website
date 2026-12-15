import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, Clock, Sparkles, Plus, Star } from 'lucide-react';
import { sound } from '../../utils/audio';

export default function OffersBentoGrid({ onAddToCart, onOpenCart, onOpenReserve, onSelectBundle, onSelectDish }) {
  const handleOrder = (item) => {
    sound.playPop();
    if (onAddToCart) {
      onAddToCart(item);
    }
    if (onOpenCart) {
      setTimeout(() => onOpenCart(), 200);
    }
  };

  return (
    <div className="w-full space-y-8 select-none">
      
      {/* =========================================================================
          BENTO HEADER (Matching the Nike Style: Bold Headline + Clean Description)
      ========================================================================= */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FF5500] animate-ping" />
            <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#FF5500]">
              Curated Dining Combos
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black tracking-tight text-white leading-tight">
            Crafted over Ember. <br className="hidden sm:inline" />
            Inspired by the Flame.
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-white/60 max-w-sm font-light leading-relaxed">
          From 48-hour fermented sourdough pizzas to charcoal-seared prime cuts, every plate is crafted to elevate your dining experience with unforgettable flavors.
        </p>
      </div>

      {/* =========================================================================
          THE NIKE-INSPIRED ASYMMETRIC BENTO GRID (THEMED OBSIDIAN & FLAME HEARTH)
      ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* -----------------------------------------------------------------------
            TILE 1: TALL LEFT CARD (Spans 2 Rows - Exact Nike Megaphone Layout)
            Item: Wood-Fired Artisan Pizza (20% OFF)
        ----------------------------------------------------------------------- */}
        <motion.div
          whileHover={{ y: -5, transition: { duration: 0.25 } }}
          className="md:row-span-2 relative bg-[#120E0B] text-white rounded-[32px] p-7 md:p-8 flex flex-col justify-between overflow-hidden shadow-2xl border border-white/[0.08] hover:border-[#FF5500]/50 min-h-[460px] md:min-h-[580px] group transition-all duration-300"
        >
          {/* Subtle Ambient Vignette & Warm Glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#FF5500]/[0.08] via-transparent to-black/40 pointer-events-none" />

          {/* Top 3D Floating Food Art (Tilted Pizza Plate with Soft Contact Shadow) */}
          <div className="relative z-10 w-full flex items-center justify-center pt-2 pb-6">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full overflow-hidden shadow-[0_25px_50px_rgba(0,0,0,0.65)] border-4 border-white/20 transition-transform duration-700 ease-out group-hover:scale-106 group-hover:rotate-2">
              <img
                src="https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=800&q=80"
                alt="Wood-Fired Pizza"
                className="w-full h-full object-cover scale-110"
              />
            </div>
            {/* Soft Contact Shadow beneath plate */}
            <div className="absolute bottom-2 w-48 h-6 bg-black/60 rounded-full blur-xl pointer-events-none" />
          </div>

          {/* Bottom Content Area */}
          <div className="relative z-10 space-y-4 pt-4 border-t border-white/[0.08]">
            <span className="bg-[#FF5500] text-black text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full inline-block shadow-sm">
              20% OFF • WOOD-FIRED
            </span>

            <div>
              <h3 className="font-serif font-black text-2xl sm:text-3xl text-white tracking-tight leading-tight group-hover:text-[#FF5500] transition-colors">
                Artisan Diavola Pizza
              </h3>
              <p className="text-xs sm:text-sm font-light text-white/70 mt-2 leading-relaxed">
                Blistered at 800°F over seasoned hickory embers. Calabrian spicy soppressata, fior di latte, and hot honey drizzle on honeycomb sourdough.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-black text-2xl text-[#FFA000]">$18</span>
                <span className="text-xs line-through text-white/40 font-mono">$22.50</span>
              </div>

              <button
                onClick={() =>
                  handleOrder({
                    id: 'bento-diavola-pizza',
                    name: 'Wood-Fired Diavola Pizza (20% OFF)',
                    priceDisplay: '$18',
                    usd: 18,
                    img: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=600&q=80',
                  })
                }
                className="bg-gradient-to-r from-[#FF5500] to-[#FFA000] hover:brightness-110 text-black font-bold text-xs py-3 px-6 rounded-full shadow-lg shadow-[#FF5500]/20 transition-all duration-300 inline-flex items-center gap-1.5 group/btn cursor-pointer active:scale-95"
              >
                <span>Order Now</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* -----------------------------------------------------------------------
            TILE 2: WIDE TOP-RIGHT CARD (Vibrant Orange Box - Matching Reference Image)
            Item: Buy 1 Get 1 Smashed Wagyu Burger
        ----------------------------------------------------------------------- */}
        <motion.div
          whileHover={{ y: -5, transition: { duration: 0.25 } }}
          className="md:col-span-2 relative bg-gradient-to-br from-[#FF5500] via-[#FF6200] to-[#E64A00] border border-[#FFA000]/40 text-white rounded-[32px] p-7 md:p-8 flex flex-col justify-between overflow-hidden shadow-[0_25px_60px_rgba(255,85,0,0.35)] min-h-[260px] group transition-all duration-300"
        >
          {/* Subtle Ambient Vignette & Highlights */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[radial-gradient(circle,rgba(255,255,255,0.2)_0%,transparent_70%)] pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent pointer-events-none" />

          {/* Left Text Content */}
          <div className="relative z-10 max-w-[60%] sm:max-w-[62%] space-y-2">
            <span className="bg-black/25 backdrop-blur-sm text-white border border-white/25 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full inline-block shadow">
              COMBO OFFER • BUY 1 GET 1 FREE
            </span>

            <h3 className="font-serif font-black text-2xl sm:text-3xl md:text-4xl text-white tracking-tight leading-tight drop-shadow-sm">
              Buy 1 Get 1 Free
            </h3>

            <p className="text-xs sm:text-sm font-medium text-white/95 leading-relaxed pt-0.5">
              Two double-smashed Angus beef burgers with melted Wisconsin cheddar, caramelized onions, and house truffle aioli on toasted brioche buns.
            </p>

            <div className="pt-2 flex items-baseline gap-2">
              <span className="font-serif font-black text-3xl text-white drop-shadow">$16</span>
              <span className="text-xs font-bold text-black bg-white/90 px-2.5 py-0.5 rounded-full shadow-sm">
                2 Burgers Included
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="relative z-10 pt-4">
            <button
              onClick={() =>
                handleOrder({
                  id: 'bento-bogo-burger',
                  name: 'Buy 1 Get 1 Wagyu Burger Combo',
                  priceDisplay: '$16',
                  usd: 16,
                  img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
                })
              }
              className="bg-white hover:bg-stone-50 text-[#E64A00] font-black text-xs py-3 px-6 rounded-full shadow-xl transition-all duration-300 inline-flex items-center gap-1.5 group/btn cursor-pointer hover:scale-105 active:scale-95"
            >
              <span>Order Now</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Overflowing Right Food Visual (Gourmet Cheeseburger Cutout) */}
          <div className="absolute -right-6 sm:-right-4 top-1/2 -translate-y-1/2 w-48 h-48 sm:w-56 sm:h-56 rounded-full overflow-hidden shadow-[0_20px_45px_rgba(0,0,0,0.45)] border-4 border-white/30 pointer-events-none select-none transition-transform duration-700 ease-out group-hover:scale-106">
            <img
              src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80"
              alt="Gourmet Burger"
              className="w-full h-full object-cover scale-110"
            />
          </div>
        </motion.div>

        {/* -----------------------------------------------------------------------
            TILE 3: MIDDLE-CENTER SQUARE CARD (Exact Nike Headphones Layout)
            Item: Creamy Handmade Pasta (25% OFF)
        ----------------------------------------------------------------------- */}
        <motion.div
          whileHover={{ y: -5, transition: { duration: 0.25 } }}
          className="relative bg-[#140F0C] text-white rounded-[32px] p-6 sm:p-7 flex flex-col justify-between overflow-hidden shadow-xl border border-white/[0.08] hover:border-[#FF5500]/40 min-h-[250px] group transition-all duration-300"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#FF5500]/[0.08] via-transparent to-black/30 pointer-events-none" />

          {/* Text Content */}
          <div className="relative z-10 max-w-[58%] space-y-1">
            <span className="bg-[#FF5500] text-black text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block shadow-sm">
              25% OFF
            </span>

            <h3 className="font-serif font-black text-2xl text-white mt-1 leading-tight tracking-tight group-hover:text-[#FF5500] transition-colors">
              PASTA
            </h3>

            <p className="text-xs font-light text-white/70 leading-snug">
              Creamy penne arrabiata with San Marzano coulis & fresh parmesan.
            </p>

            <p className="font-serif font-black text-xl text-[#FFA000] pt-1">$15</p>
          </div>

          {/* Button */}
          <div className="relative z-10 pt-3">
            <button
              onClick={() =>
                handleOrder({
                  id: 'bento-creamy-pasta',
                  name: 'Truffle Penne Arrabiata (25% OFF)',
                  priceDisplay: '$15',
                  usd: 15,
                  img: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281775?auto=format&fit=crop&w=600&q=80',
                })
              }
              className="bg-[#FF5500] hover:bg-[#FFA000] text-black font-bold text-xs py-2.5 px-5 rounded-full shadow-md transition-all duration-300 inline-flex items-center gap-1.5 group/btn cursor-pointer active:scale-95"
            >
              <span>Order Now</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Overflowing Right Food Visual */}
          <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-44 h-44 rounded-full overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.55)] border-4 border-white/20 pointer-events-none select-none transition-transform duration-700 ease-out group-hover:scale-106">
            <img
              src="https://images.unsplash.com/photo-1621996346565-e3d5d6281775?auto=format&fit=crop&w=600&q=80"
              alt="Penne Pasta"
              className="w-full h-full object-cover scale-110"
            />
          </div>
        </motion.div>

        {/* -----------------------------------------------------------------------
            TILE 4: MIDDLE-RIGHT SQUARE CARD (Exact Nike Bag Layout)
            Item: Charcoal Prime Ribeye (Chef's Pick)
        ----------------------------------------------------------------------- */}
        <motion.div
          whileHover={{ y: -5, transition: { duration: 0.25 } }}
          className="relative bg-gradient-to-br from-[#24130A] to-[#120904] text-white rounded-[32px] p-6 sm:p-7 flex flex-col justify-between overflow-hidden shadow-xl border border-[#FF5500]/40 min-h-[250px] group transition-all duration-300"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#FF5500]/10 via-transparent to-black/30 pointer-events-none" />

          {/* Text Content */}
          <div className="relative z-10 max-w-[58%] space-y-1">
            <span className="bg-white/90 text-black text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block shadow-sm">
              CHEF'S PICK
            </span>

            <h3 className="font-serif font-black text-2xl text-white mt-1 leading-tight tracking-tight group-hover:text-[#FF5500] transition-colors">
              CHARCOAL GRILL
            </h3>

            <p className="text-xs font-light text-white/80 leading-snug">
              Dry-aged Angus ribeye with bone marrow glaze & herb salt.
            </p>

            <p className="font-serif font-black text-xl text-[#FFA000] pt-1">$28</p>
          </div>

          {/* Button */}
          <div className="relative z-10 pt-3">
            <button
              onClick={() =>
                handleOrder({
                  id: 'bento-charcoal-ribeye',
                  name: 'Charcoal Dry-Aged Ribeye Platter',
                  priceDisplay: '$28',
                  usd: 28,
                  img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
                })
              }
              className="bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs py-2.5 px-5 rounded-full shadow-md transition-all duration-300 inline-flex items-center gap-1.5 group/btn cursor-pointer active:scale-95 hover:brightness-110"
            >
              <span>Order Now</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Overflowing Right Food Visual */}
          <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-44 h-44 rounded-full overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.65)] border-4 border-white/20 pointer-events-none select-none transition-transform duration-700 ease-out group-hover:scale-106">
            <img
              src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80"
              alt="Charcoal Ribeye"
              className="w-full h-full object-cover scale-110"
            />
          </div>
        </motion.div>

        {/* -----------------------------------------------------------------------
            TILE 5: BOTTOM-LEFT WIDE CARD (Spans 2 Columns - Exact Nike Sneakers Layout)
            Item: 50% OFF The Grand Flavoro Feast
        ----------------------------------------------------------------------- */}
        <motion.div
          whileHover={{ y: -5, transition: { duration: 0.25 } }}
          className="md:col-span-2 relative bg-gradient-to-r from-[#17110C] via-[#24170F] to-[#17110C] border border-[#FF5500]/40 rounded-[32px] p-7 md:p-8 flex flex-col justify-between overflow-hidden shadow-2xl min-h-[260px] group transition-all duration-300"
        >
          {/* Subtle Ambient Background Highlight */}
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-[radial-gradient(circle,rgba(255,85,0,0.18)_0%,transparent_70%)] pointer-events-none" />

          {/* Left Text Content */}
          <div className="relative z-10 max-w-[62%] sm:max-w-[65%] space-y-2">
            <span className="bg-[#FF5500] text-black text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-lg inline-block">
              SPECIAL OFFER • 50% OFF
            </span>

            <h3 className="font-serif font-black text-2xl sm:text-3xl md:text-4xl text-white tracking-tight leading-tight group-hover:text-[#FF5500] transition-colors">
              The Grand Flavoro Feast
            </h3>

            <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-light">
              2 Large Wood-Fired Pizzas, Charcoal Herb Chicken Platter, Crispy Truffle Fries, and 4 Chilled Fruit Spritzes.
            </p>

            <div className="pt-2 flex items-baseline gap-3">
              <span className="font-serif font-black text-3xl text-[#FF5500]">$39</span>
              <span className="text-sm line-through text-white/40 font-mono">$78</span>
              <span className="text-xs text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                Save $39 Today
              </span>
            </div>
          </div>

          {/* Action Row */}
          <div className="relative z-10 pt-4 flex flex-wrap items-center gap-4">
            <button
              onClick={() =>
                handleOrder({
                  id: 'bento-grand-feast-50',
                  name: 'Grand Flavoro Feast (50% OFF)',
                  priceDisplay: '$39',
                  usd: 39,
                  img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
                })
              }
              className="bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs uppercase tracking-wider py-3 px-6 rounded-full shadow-lg shadow-[#FF5500]/20 hover:brightness-110 transition-all inline-flex items-center gap-2 group/btn cursor-pointer active:scale-95"
            >
              <span>Order 50% Feast</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </button>

            {onSelectBundle ? (
              <button
                onClick={() => {
                  sound.playPop();
                  onSelectBundle('bundle-family-feast');
                }}
                className="text-xs text-[#FF5500] hover:underline font-semibold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Customize Bundle Items</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : onOpenReserve ? (
              <button
                onClick={() => {
                  sound.playPop();
                  onOpenReserve();
                }}
                className="text-xs text-white/70 hover:text-[#FF5500] font-semibold transition-colors underline underline-offset-4"
              >
                Or Book Table to Dine In
              </button>
            ) : null}
          </div>

          {/* Overflowing Right Food Visual (Feast Platter with Soft Shadow) */}
          <div className="hidden sm:block absolute -right-10 md:-right-6 -bottom-8 w-60 h-60 md:w-72 md:h-72 rounded-full overflow-hidden shadow-2xl border-4 border-[#FF5500]/20 pointer-events-none select-none transition-transform duration-700 ease-out group-hover:scale-106 group-hover:rotate-2">
            <img
              src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80"
              alt="Feast Platter"
              className="w-full h-full object-cover scale-110"
            />
          </div>
        </motion.div>

      </div>
    </div>
  );
}
