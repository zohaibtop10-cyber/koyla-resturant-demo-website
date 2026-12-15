import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Flame, Clock, Star, ShieldCheck, Plus, Minus, ArrowLeft, ArrowRight, Heart, Share2, Wine, ChefHat, Check, Award } from 'lucide-react';
import { sound } from '../utils/audio';
import { MENU_ITEMS } from '../components/flavoro/FullMenuCatalog';

export default function DishDetailPage({ dishId, onAddToCart, onNavigateHome, onNavigateMenu, onOpenBooking, onSelectDish }) {
  const [qty, setQty] = useState(1);
  const [selectedCrust, setSelectedCrust] = useState('sourdough');
  const [extraCheese, setExtraCheese] = useState(false);
  const [extraTruffle, setExtraTruffle] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [dishId]);

  // Find dish or fallback to first dish
  const dish = (MENU_ITEMS || []).find((d) => d.id === dishId) || MENU_ITEMS[0];

  // Related dishes from same category
  const relatedDishes = (MENU_ITEMS || [])
    .filter((d) => d.category === dish?.category && d.id !== dish?.id)
    .slice(0, 3);

  const basePrice = dish?.price || 18;
  const addonCost = (extraCheese ? 3 : 0) + (extraTruffle ? 5 : 0);
  const totalPrice = (basePrice + addonCost) * qty;

  const handleAddToCart = () => {
    sound.playAdd();
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 2000);

    onAddToCart({
      id: `${dish.id}-${selectedCrust}-${extraCheese ? 'cheese' : 'std'}-${extraTruffle ? 'truffle' : 'std'}`,
      name: `${dish.name} (${selectedCrust.toUpperCase()}${extraCheese ? ' + Xtra Fior di Latte' : ''}${extraTruffle ? ' + Truffle' : ''})`,
      priceDisplay: `$${(basePrice + addonCost)}`,
      usd: basePrice + addonCost,
      qty: qty,
      img: dish.img,
    });
  };

  return (
    <div className="min-h-screen bg-[#070504] text-white selection:bg-[#FF5500] selection:text-black pt-28 pb-24">
      {/* Breadcrumb Navigation Bar */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 flex items-center justify-between border-b border-white/[0.06] text-xs text-white/50 font-mono">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sound.playPop();
              if (onNavigateHome) onNavigateHome();
            }}
            className="hover:text-[#FF5500] transition-colors"
          >
            Home
          </button>
          <span>/</span>
          <button
            onClick={() => {
              sound.playPop();
              if (onNavigateMenu) onNavigateMenu();
            }}
            className="hover:text-[#FF5500] transition-colors"
          >
            Menu
          </button>
          <span>/</span>
          <span className="text-white capitalize">{dish.category}</span>
          <span>/</span>
          <span className="text-[#FF5500] font-semibold">{dish.name}</span>
        </div>

        <button
          onClick={() => {
            sound.playPop();
            if (onNavigateMenu) onNavigateMenu();
          }}
          className="flex items-center gap-1.5 text-xs text-white/70 hover:text-[#FF5500] transition-colors font-sans"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Menu</span>
        </button>
      </div>

      {/* Main Hero & Customizer Section */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-14 items-start">
          
          {/* Left Column: Multi-Angle Imagery & Hearth Badges */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl group">
              <img
                src={dish.img}
                alt={dish.name}
                className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

              {/* Price Pill */}
              <div className="absolute top-5 right-5 bg-black/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/15 shadow-xl">
                <span className="text-[#FF5500] font-black text-lg font-mono">${basePrice}</span>
              </div>

              {/* Category Badges */}
              <div className="absolute top-5 left-5 flex flex-wrap gap-2">
                <span className="bg-[#FF5500] text-black text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
                  Wood-Fired Hearth
                </span>
                {dish.dietary?.includes('chef') && (
                  <span className="bg-black/75 backdrop-blur-md text-amber-300 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-amber-300/30">
                    ⭐ Chef's Signature
                  </span>
                )}
              </div>

              {/* Bottom Quick Specs */}
              <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-xs text-white/80 font-mono">
                <span className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg">
                  <Flame className="w-3.5 h-3.5 text-[#FF5500]" /> 800°F Oak Wood
                </span>
                <span className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg">
                  <Clock className="w-3.5 h-3.5 text-[#FF5500]" /> {dish.prepTime || '14 mins prep'}
                </span>
                <span className="bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg">
                  {dish.calories || '740 kcal'}
                </span>
              </div>
            </div>

            {/* Preparation Guarantee Strip */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-[#120F0D] border border-white/[0.07] rounded-2xl p-3 text-center">
                <Award className="w-4 h-4 text-[#FF5500] mx-auto mb-1" />
                <span className="text-[10px] text-white/50 block font-mono">FERMENTATION</span>
                <span className="text-xs font-bold text-white">48-Hr Sourdough</span>
              </div>
              <div className="bg-[#120F0D] border border-white/[0.07] rounded-2xl p-3 text-center">
                <ShieldCheck className="w-4 h-4 text-[#FF5500] mx-auto mb-1" />
                <span className="text-[10px] text-white/50 block font-mono">ORIGIN</span>
                <span className="text-xs font-bold text-white">100% Certified D.O.P.</span>
              </div>
              <div className="bg-[#120F0D] border border-white/[0.07] rounded-2xl p-3 text-center">
                <ChefHat className="w-4 h-4 text-[#FF5500] mx-auto mb-1" />
                <span className="text-[10px] text-white/50 block font-mono">CRAFT</span>
                <span className="text-xs font-bold text-white">Hand-Stretched</span>
              </div>
            </div>
          </div>

          {/* Right Column: Culinary Description & Ordering Form */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#FF5500] font-semibold tracking-wider uppercase mb-1">
                <span>{dish.category}</span>
                <span>•</span>
                <div className="flex items-center text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span className="ml-1 text-white font-mono text-xs">(4.9/5 • 128 Reviews)</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-white tracking-tight leading-tight">
                {dish.name}
              </h1>

              <p className="text-sm md:text-base text-white/70 leading-relaxed font-light mt-3">
                {dish.description}
              </p>
            </div>

            {/* Customization Options */}
            <div className="space-y-4 pt-2 border-t border-white/[0.08]">
              {/* Dough / Base Choice */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2 font-mono">
                  1. Artisan Base Fermentation
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'sourdough', label: 'Classic 48-Hr Sourdough', desc: 'Light, airy honeycomb crust' },
                    { id: 'gluten-free', label: 'Ancient Grain Gluten-Safe', desc: 'Certified segregated oven' },
                  ].map((crust) => (
                    <button
                      key={crust.id}
                      onClick={() => {
                        sound.playPop();
                        setSelectedCrust(crust.id);
                      }}
                      className={`p-3 rounded-2xl text-left border transition-all ${
                        selectedCrust === crust.id
                          ? 'bg-[#FF5500]/10 border-[#FF5500] text-white shadow-md'
                          : 'bg-black/40 border-white/10 text-white/60 hover:border-white/20'
                      }`}
                    >
                      <span className="text-xs font-bold block">{crust.label}</span>
                      <span className="text-[10px] text-white/40 block mt-0.5">{crust.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chef Upgrades */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2 font-mono">
                  2. Gourmet Chef Enhancements
                </label>
                <div className="space-y-2">
                  <label className="flex items-center justify-between p-3 rounded-2xl bg-black/40 border border-white/10 hover:border-white/20 cursor-pointer transition-colors">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={extraCheese}
                        onChange={(e) => {
                          sound.playPop();
                          setExtraCheese(e.target.value === 'true' || e.target.checked);
                        }}
                        className="w-4 h-4 accent-[#FF5500] rounded"
                      />
                      <div>
                        <span className="text-xs font-bold text-white block">Extra Buffalo Fior di Latte Mozzarella</span>
                        <span className="text-[10px] text-white/40">Hand-pulled creamy Italian curd</span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#FF5500]">+$3.00</span>
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-2xl bg-black/40 border border-white/10 hover:border-white/20 cursor-pointer transition-colors">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={extraTruffle}
                        onChange={(e) => {
                          sound.playPop();
                          setExtraTruffle(e.target.value === 'true' || e.target.checked);
                        }}
                        className="w-4 h-4 accent-[#FF5500] rounded"
                      />
                      <div>
                        <span className="text-xs font-bold text-white block">Shaved Alba White Truffle & Cold-Pressed Oil</span>
                        <span className="text-[10px] text-white/40">Pure aromatic Piedmont harvest</span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#FF5500]">+$5.00</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Sommelier Beverage Pairing Recommendation */}
            <div className="bg-[#17120E] border border-[#FF5500]/20 rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FF5500]/10 border border-[#FF5500]/20 flex items-center justify-center text-[#FF5500] shrink-0">
                  <Wine className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-[#FF5500] uppercase tracking-wider font-semibold block font-mono">
                    Sommelier Pairing
                  </span>
                  <p className="text-xs font-semibold text-white">Sparkling Blood Orange & Rosemary Spritz ($6)</p>
                  <p className="text-[10px] text-white/50">Cuts through richness with crisp botanical zest.</p>
                </div>
              </div>
              <button
                onClick={() => {
                  sound.playPop();
                  onAddToCart({
                    id: 'drink-spritz',
                    name: 'Sparkling Blood Orange Spritz',
                    priceDisplay: '$6',
                    usd: 6,
                    img: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80',
                  });
                }}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#FF5500] hover:text-black text-white text-[11px] font-bold transition-all"
              >
                + Add Drink
              </button>
            </div>

            {/* Price & Quantity Add to Cart Controls */}
            <div className="pt-4 border-t border-white/[0.08] flex items-center gap-4">
              {/* Quantity Counter */}
              <div className="flex items-center bg-white/[0.04] border border-white/10 rounded-2xl px-3 py-2">
                <button
                  onClick={() => {
                    sound.playPop();
                    setQty((prev) => Math.max(1, prev - 1));
                  }}
                  className="p-1 text-white/60 hover:text-white hover:bg-white/10 rounded transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono font-black text-sm text-white">
                  {qty}
                </span>
                <button
                  onClick={() => {
                    sound.playPop();
                    setQty((prev) => prev + 1);
                  }}
                  className="p-1 text-white/60 hover:text-white hover:bg-white/10 rounded transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Main Order Button */}
              <button
                onClick={handleAddToCart}
                className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-[#FF5500]/20 flex items-center justify-center gap-2"
              >
                {addedAnimation ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Added to Order!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>Add to Order • ${totalPrice}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Related Dishes from same category */}
        {relatedDishes.length > 0 && (
          <div className="mt-20 pt-12 border-t border-white/[0.08]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs font-semibold tracking-wider text-[#FF5500] uppercase font-mono">Complementary Creations</span>
                <h3 className="font-serif font-black text-2xl text-white mt-1">More from {dish.category}</h3>
              </div>
              <button
                onClick={() => {
                  sound.playPop();
                  if (onNavigateMenu) onNavigateMenu();
                }}
                className="text-xs text-[#FF5500] hover:underline flex items-center gap-1"
              >
                View Full Category <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedDishes.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    sound.playPop();
                    if (onSelectDish) onSelectDish(item.id);
                  }}
                  className="group cursor-pointer bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/50 rounded-3xl overflow-hidden transition-all duration-300 p-4 space-y-3"
                >
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-black">
                    <img
                      src={item.img}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-serif font-bold text-base text-white group-hover:text-[#FF5500] transition-colors">
                      {item.name}
                    </h4>
                    <span className="font-mono font-bold text-sm text-[#FF5500]">{item.priceDisplay}</span>
                  </div>
                  <p className="text-xs text-white/50 line-clamp-1">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
