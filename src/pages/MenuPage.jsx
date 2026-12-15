import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Flame, Sparkles, Filter, Wine, ShieldCheck, Plus, Minus, Check, Clock, Award, SlidersHorizontal, Grid, List } from 'lucide-react';
import { sound } from '../utils/audio';
import { MENU_ITEMS } from '../components/flavoro/FullMenuCatalog';

const CATEGORIES = [
  { id: 'all', label: 'All Creations', icon: '✨' },
  { id: 'pizzas', label: 'Artisan Pizzas', icon: '🍕' },
  { id: 'grills', label: 'Flame-Grill & Steaks', icon: '🥩' },
  { id: 'burgers', label: 'Gourmet Burgers', icon: '🍔' },
  { id: 'pastas', label: 'Handmade Pastas', icon: '🍝' },
  { id: 'biryani', label: 'Biryani & Rice', icon: '🍚' },
  { id: 'starters', label: 'Starters & Tapas', icon: '🥟' },
  { id: 'desserts', label: 'Desserts & Sweets', icon: '🍰' },
  { id: 'drinks', label: 'Artisanal Drinks', icon: '🍹' },
];

const DIETARY_FILTERS = [
  { id: 'all', label: 'All Dishes' },
  { id: 'chef', label: '⭐ Chef Special' },
  { id: 'bestseller', label: '👑 Bestseller' },
  { id: 'veg', label: '🌱 Vegetarian' },
  { id: 'spicy', label: '🔥 Spicy' },
  { id: 'gf', label: '🌾 Gluten-Free' },
];

export default function MenuPage({ onAddToCart, onNavigateHome, onOpenBooking, cart = [], onSelectDish, cms }) {
  const menuCfg = cms?.pages?.menuPage || {};
  const allMenuItems = useMemo(() => {
    const custom = Array.isArray(menuCfg.customDishes) ? menuCfg.customDishes : [];
    const overrides = menuCfg.dishOverrides || {};
    const hidden = menuCfg.hiddenDishIds || [];
    const base = (MENU_ITEMS || [])
      .filter((d) => !hidden.includes(d.id))
      .map((d) => ({ ...d, ...(overrides[d.id] || {}) }));
    return [...custom, ...base];
  }, [menuCfg.customDishes, menuCfg.dishOverrides, menuCfg.hiddenDishIds]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDietary, setSelectedDietary] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [quantities, setQuantities] = useState({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const getQty = (id) => quantities[id] || 1;
  const setItemQty = (id, delta) => {
    sound.playPop();
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + delta),
    }));
  };

  const filteredItems = useMemo(() => {
    return allMenuItems.filter((item) => {
      const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchDietary =
        selectedDietary === 'all' ||
        (item.dietary && item.dietary.includes(selectedDietary));
      const matchSearch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchDietary && matchSearch;
    });
  }, [allMenuItems, selectedCategory, selectedDietary, searchQuery]);

  const handleAdd = (dish) => {
    const qty = getQty(dish.id);
    for (let i = 0; i < qty; i++) {
      onAddToCart(dish);
    }
    // reset local qty to 1
    setQuantities((prev) => ({ ...prev, [dish.id]: 1 }));
  };

  return (
    <div className="min-h-screen bg-[#070504] text-white selection:bg-[#FF5500] selection:text-black pt-28 pb-24">
      {/* 1. Page Header with Atmospheric Glow */}
      <section className="relative px-6 py-12 md:py-16 text-center overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,85,0,0.14)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070504]/50 via-transparent to-[#070504] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 space-y-4">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">
            <span className="w-8 h-px bg-[#FF5500]/40" />
            <span>{menuCfg.heroBadge || 'Grand Culinary Catalog'}</span>
            <span className="w-8 h-px bg-[#FF5500]/40" />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white">
            {menuCfg.heroTitle || 'Discover Our Artisan Creations'}
          </h1>

          <p className="text-sm md:text-base text-white/70 max-w-2xl mx-auto font-light leading-relaxed">
            {menuCfg.heroSubtitle || 'Every dish is wood-fired to 800°F over seasoned hickory embers or slow-simmered with heritage spices. Freshly crafted to order.'}
          </p>

          {/* Breadcrumb Navigation */}
          <div className="flex items-center justify-center gap-2 text-xs text-white/40 pt-2 font-mono">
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
            <span className="text-[#FF5500]">Full Menu</span>
          </div>

          {/* Real-time Search Box */}
          <div className="pt-6 max-w-xl mx-auto">
            <div className="relative group">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search wood-fired pizzas, ribeye steaks, desserts..."
                className="w-full bg-[#120F0D]/90 border border-white/10 rounded-2xl py-3.5 pl-12 pr-10 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] transition-all shadow-xl backdrop-blur-md"
              />
              <Search className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-[#FF5500] transition-colors" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Sticky Category Bar & Dietary Filter Rail */}
      <div className="sticky top-20 z-30 bg-[#070504]/95 backdrop-blur-md border-b border-white/[0.08] py-4 px-4 md:px-8 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Category Horizontal Scroll Rail */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    sound.playPop();
                    setSelectedCategory(cat.id);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[#FF5500] text-black shadow-lg shadow-[#FF5500]/20 scale-105'
                      : 'bg-white/[0.04] text-white/80 hover:bg-white/[0.08] hover:text-white border border-white/[0.05]'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Controls: Dietary Dropdown & View Mode Switcher */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            {/* Dietary Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {DIETARY_FILTERS.map((df) => {
                const active = selectedDietary === df.id;
                return (
                  <button
                    key={df.id}
                    onClick={() => {
                      sound.playPop();
                      setSelectedDietary(df.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all ${
                      active
                        ? 'bg-white text-black font-semibold'
                        : 'bg-white/[0.04] text-white/60 hover:text-white border border-white/[0.04]'
                    }`}
                  >
                    {df.label}
                  </button>
                );
              })}
            </div>

            {/* Layout Toggle */}
            <div className="hidden sm:flex items-center bg-white/[0.05] p-1 rounded-xl border border-white/10 shrink-0">
              <button
                onClick={() => {
                  sound.playPop();
                  setViewMode('grid');
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-[#FF5500] text-black' : 'text-white/60 hover:text-white'
                }`}
                title="Grid View"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  sound.playPop();
                  setViewMode('list');
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-[#FF5500] text-black' : 'text-white/60 hover:text-white'
                }`}
                title="Editorial List View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Catalog Content: Results Count & Active Tags */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8">
        <div className="flex items-center justify-between text-xs text-white/50 mb-6 pb-2 border-b border-white/[0.06]">
          <div>
            Showing <span className="text-[#FF5500] font-bold">{filteredItems.length}</span> curated dishes
            {selectedCategory !== 'all' && (
              <span> in <span className="text-white capitalize">{selectedCategory}</span></span>
            )}
          </div>
          {(selectedCategory !== 'all' || selectedDietary !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                sound.playPop();
                setSelectedCategory('all');
                setSelectedDietary('all');
                setSearchQuery('');
              }}
              className="text-[#FF5500] hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white/[0.02] rounded-3xl border border-white/[0.06]">
            <Flame className="w-12 h-12 text-[#FF5500]/40 mx-auto mb-4" />
            <h3 className="text-xl font-serif font-bold text-white mb-2">No matching dishes found</h3>
            <p className="text-sm text-white/50 mb-6">Try clearing your search keyword or switching dietary filters.</p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedDietary('all');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 rounded-xl bg-[#FF5500] text-black font-semibold text-xs uppercase tracking-wider hover:bg-[#FFA000] transition-all"
            >
              View Full Menu
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* GRID VIEW */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredItems.map((dish) => {
              const qty = getQty(dish.id);
              const isAdded = cart.some((c) => c.id === dish.id);

              return (
                <motion.div
                  key={dish.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="group bg-[#120F0D] rounded-3xl overflow-hidden border border-white/[0.08] hover:border-[#FF5500]/50 transition-all duration-300 hover:shadow-2xl hover:shadow-[#FF5500]/10 flex flex-col justify-between"
                >
                  {/* Image Container with Badges */}
                  <div
                    onClick={() => {
                      if (onSelectDish) {
                        sound.playPop();
                        onSelectDish(dish.id);
                      }
                    }}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-black/40 cursor-pointer"
                  >
                    <img
                      src={dish.img}
                      alt={dish.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#120F0D] via-transparent to-black/30 pointer-events-none" />

                    {/* Price Pill */}
                    <div className="absolute top-4 right-4 bg-[#070504]/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 shadow-lg">
                      <span className="text-[#FF5500] font-extrabold text-sm font-mono">{dish.priceDisplay}</span>
                    </div>

                    {/* Dietary Badges */}
                    <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                      {dish.dietary?.map((tag) => (
                        <span
                          key={tag}
                          className="bg-black/75 backdrop-blur-md text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full text-white/90 border border-white/10"
                        >
                          {tag === 'chef' ? '⭐ Chef Special' : tag === 'bestseller' ? '👑 Bestseller' : tag}
                        </span>
                      ))}
                    </div>

                    {/* Quick Specs (Prep Time / Cal) */}
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-white/70">
                      {dish.prepTime && (
                        <span className="flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded-md backdrop-blur-sm">
                          <Clock className="w-3 h-3 text-[#FF5500]" /> {dish.prepTime}
                        </span>
                      )}
                      {dish.calories && (
                        <span className="bg-black/60 px-2 py-0.5 rounded-md backdrop-blur-sm">
                          {dish.calories}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div
                      onClick={() => {
                        if (onSelectDish) {
                          sound.playPop();
                          onSelectDish(dish.id);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <h3 className="font-serif font-bold text-xl text-white group-hover:text-[#FF5500] transition-colors leading-snug">
                        {dish.name}
                      </h3>
                      <p className="text-xs text-white/60 line-clamp-2 mt-2 leading-relaxed">
                        {dish.description}
                      </p>
                    </div>

                    {/* Action Footer: Quantity Selector + Add Button */}
                    <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
                      {/* Local Quantity Control */}
                      <div className="flex items-center bg-white/[0.04] border border-white/10 rounded-xl px-2 py-1">
                        <button
                          onClick={() => setItemQty(dish.id, -1)}
                          className="p-1 text-white/60 hover:text-white hover:bg-white/10 rounded transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center font-mono font-bold text-xs text-white">
                          {qty}
                        </span>
                        <button
                          onClick={() => setItemQty(dish.id, 1)}
                          className="p-1 text-white/60 hover:text-white hover:bg-white/10 rounded transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Add to Order Button */}
                      <button
                        onClick={() => handleAdd(dish)}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-md shadow-[#FF5500]/15"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add {qty > 1 ? `(${qty})` : ''}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* EDITORIAL LIST VIEW */
          <div className="space-y-4 max-w-4xl mx-auto">
            {filteredItems.map((dish) => {
              return (
                <div
                  key={dish.id}
                  className="group bg-[#120F0D]/60 border border-white/[0.07] hover:border-[#FF5500]/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <img
                      src={dish.img}
                      alt={dish.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-white/10"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-base text-white group-hover:text-[#FF5500] transition-colors">
                          {dish.name}
                        </h4>
                        {dish.dietary?.includes('chef') && (
                          <span className="text-[10px] bg-[#FF5500]/20 text-[#FF5500] px-2 py-0.5 rounded-full font-semibold">Chef's Pick</span>
                        )}
                      </div>
                      <p className="text-xs text-white/50 max-w-md line-clamp-1 mt-1">
                        {dish.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                    <span className="font-serif font-bold text-lg text-[#FF5500]">{dish.priceDisplay}</span>
                    <button
                      onClick={() => onAddToCart(dish)}
                      className="px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#FFA000] text-black font-bold text-xs uppercase tracking-wider transition-all"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Interactive Sommelier & Beverage Pairing Guide */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 mt-24">
        <div className="bg-gradient-to-r from-[#17120E] via-[#241A14] to-[#17120E] border border-[#FF5500]/30 rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_center,rgba(255,85,0,0.15)_0%,transparent_70%)] pointer-events-none" />

          <div className="max-w-2xl relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-xs font-semibold tracking-wider uppercase border border-[#FF5500]/20">
              <Wine className="w-3.5 h-3.5" />
              <span>Chef's Sommelier Pairing Guide</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white">
              Elevate Your Feast with the Perfect Pairing
            </h2>

            <p className="text-sm text-white/70 leading-relaxed font-light">
              Our in-house beverage director curates artisanal shrubs, cold-pressed mocktails, and botanical infusions designed to harmonize with the deep smoke of hickory embers.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-black/40 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <span className="text-[11px] text-[#FF5500] uppercase tracking-wider font-semibold block mb-1">Pizzas & Pastas</span>
                <p className="text-xs text-white/80 font-medium">Sparkling Blood Orange & Rosemary Spritz</p>
                <p className="text-[10px] text-white/50 mt-1">Cuts through creamy fior di latte with crisp citrus zest.</p>
              </div>

              <div className="bg-black/40 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <span className="text-[11px] text-[#FF5500] uppercase tracking-wider font-semibold block mb-1">Flame-Grilled Steaks</span>
                <p className="text-xs text-white/80 font-medium">Smoked Blackberry Shrub & Star Anise</p>
                <p className="text-[10px] text-white/50 mt-1">Tannic depth matching charred prime beef crust.</p>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={() => {
                  sound.playPop();
                  if (onOpenBooking) onOpenBooking();
                }}
                className="px-6 py-3 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-[#FF5500] hover:text-black transition-all"
              >
                Reserve a Table for Dinner
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Allergen Advisory & Kitchen Commitment Strip */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 mt-16">
        <div className="border border-white/[0.08] bg-white/[0.02] rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FF5500]/10 border border-[#FF5500]/20 flex items-center justify-center text-[#FF5500] shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-base text-white">Allergen Safety & Custom Plating Protocols</h4>
              <p className="text-xs text-white/60 mt-1 max-w-2xl leading-relaxed">
                We strictly manage allergen cross-contact in our prep kitchens. Vegetarian, gluten-friendly, and nut-safe preparations are available upon request—kindly inform your concierge or table server.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playPop();
              if (onOpenBooking) onOpenBooking();
            }}
            className="shrink-0 px-5 py-2.5 rounded-xl border border-white/20 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10 transition-colors"
          >
            Inquire with Concierge
          </button>
        </div>
      </section>
    </div>
  );
}
