import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Star, Clock, Flame, ShoppingBag, ArrowRight } from 'lucide-react';
import { sound } from '../../utils/audio';
import { isDishSoldOut } from '../../services/restaurantStore';

/**
 * Vintage gold scrollwork flourish SVG
 */
function GoldScrollworkFlourish({ className = "w-12 h-5" }) {
  return (
    <svg
      viewBox="0 0 60 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M2 10 C10 3, 20 17, 30 10 C40 3, 50 17, 58 10" />
      <circle cx="30" cy="10" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="2" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="58" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <path d="M16 10 C20 6, 25 7, 30 10 C35 13, 40 14, 44 10" strokeDasharray="1.5 2" opacity="0.6" />
    </svg>
  );
}

/**
 * 14 Hand-Curated Premium Restaurant Dishes Across 6 Categories
 */
const DISHES_CATALOG = [
  // Steaks & Grills
  {
    id: 'special-angus-ribeye',
    name: 'Prime Black Angus Ribeye',
    subtitle: 'Charcoal-seared 12oz cut, roasted bone marrow garlic butter, rosemary sprig.',
    price: 38,
    priceDisplay: '$38',
    category: 'Steaks & Grills',
    badge: '👑 Bestseller',
    rating: '4.9',
    prepTime: '20 min',
    tags: ['Dry-Aged', 'Charcoal'],
    img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'special-lamb-shank',
    name: 'Braised Herb Lamb Shank',
    subtitle: 'Slow-braised New Zealand lamb, Chianti red wine reduction, roasted garlic parsnip puree.',
    price: 32,
    priceDisplay: '$32',
    category: 'Steaks & Grills',
    badge: '⭐ Chef Special',
    rating: '4.9',
    prepTime: '25 min',
    tags: ['Slow-Cooked', 'Tender'],
    img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'special-flame-chicken',
    name: 'Tuscan Herb Grilled Chicken',
    subtitle: 'Free-range chicken breast marinated in Meyer lemon, cold-pressed olive oil & thyme.',
    price: 24,
    priceDisplay: '$24',
    category: 'Steaks & Grills',
    badge: '🔥 Popular',
    rating: '4.8',
    prepTime: '18 min',
    tags: ['Organic', 'Lean'],
    img: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80',
  },

  // Artisan Pizzas
  {
    id: 'special-truffle-margherita',
    name: 'Truffle Margherita D.O.P.',
    subtitle: 'San Marzano coulis, fresh buffalo mozzarella, shaved black summer truffles, sweet basil.',
    price: 22,
    priceDisplay: '$22',
    category: 'Artisan Pizzas',
    badge: '⭐ Chef Special',
    rating: '4.9',
    prepTime: '14 min',
    tags: ['Wood-Fired', 'Sourdough'],
    img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'special-diavola-flame',
    name: 'Calabrian Diavola Rustica',
    subtitle: 'Spicy artisanal soppressata, fiery Calabrian chili honey drizzle, smoked scamorza cheese.',
    price: 24,
    priceDisplay: '$24',
    category: 'Artisan Pizzas',
    badge: '🔥 Hot & Spicy',
    rating: '4.9',
    prepTime: '15 min',
    tags: ['Spicy', 'Crispy Crust'],
    img: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'special-quattro-formaggi',
    name: 'Quattro Formaggi al Tartufo',
    subtitle: 'Gorgonzola dolce, aged pecorino, parmesan reggiano 24-month, fior di latte, lavender honey.',
    price: 23,
    priceDisplay: '$23',
    category: 'Artisan Pizzas',
    badge: '🧀 Gourmet',
    rating: '4.8',
    prepTime: '14 min',
    tags: ['4 Cheeses', 'Rich'],
    img: 'https://images.unsplash.com/photo-1573821663912-569905455b1c?auto=format&fit=crop&w=800&q=80',
  },

  // Gourmet Burgers
  {
    id: 'special-wagyu-burger',
    name: 'Truffle Wagyu Smash Burger',
    subtitle: 'Double Wagyu beef patty, black truffle aioli, melted aged cheddar, buttered brioche bun.',
    price: 20,
    priceDisplay: '$20',
    category: 'Gourmet Burgers',
    badge: '👑 Bestseller',
    rating: '5.0',
    prepTime: '12 min',
    tags: ['Wagyu Beef', 'Brioche'],
    img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'special-crispy-chicken-burger',
    name: 'Hot Honey Crispy Chicken Burger',
    subtitle: 'Crispy buttermilk chicken breast, spicy habanero honey glaze, tangy purple cabbage slaw.',
    price: 18,
    priceDisplay: '$18',
    category: 'Gourmet Burgers',
    badge: '🔥 Crunchy',
    rating: '4.8',
    prepTime: '14 min',
    tags: ['Crispy', 'Hot Honey'],
    img: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=800&q=80',
  },

  // Handmade Pastas
  {
    id: 'special-seafood-pasta',
    name: 'Lobster & Prawn Tagliatelle',
    subtitle: 'Hand-rolled egg tagliatelle, butter-poached lobster tail, tiger prawns, saffron bisque.',
    price: 28,
    priceDisplay: '$28',
    category: 'Handmade Pastas',
    badge: '⭐ Chef Special',
    rating: '4.9',
    prepTime: '16 min',
    tags: ['Handmade', 'Seafood'],
    img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'special-wild-mushroom-ravioli',
    name: 'Truffle Wild Mushroom Ravioli',
    subtitle: 'Chanterelle & porcini stuffed parcels, brown butter sage emulsion, 24-month parmesan.',
    price: 25,
    priceDisplay: '$25',
    category: 'Handmade Pastas',
    badge: '🌱 Vegetarian',
    rating: '4.8',
    prepTime: '15 min',
    tags: ['Hand-Crafted', 'Earthy'],
    img: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
  },

  // Seafood & Specialties
  {
    id: 'special-chilean-sea-bass',
    name: 'Pan-Seared Chilean Sea Bass',
    subtitle: 'Crisp skin wild sea bass, saffron emulsion, roasted baby fennel, citrus herb glaze.',
    price: 36,
    priceDisplay: '$36',
    category: 'Seafood',
    badge: '⭐ Signature',
    rating: '4.9',
    prepTime: '22 min',
    tags: ['Wild Caught', 'Delicate'],
    img: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'special-garlic-butter-prawns',
    name: 'Jumbo Sizzling Garlic Prawns',
    subtitle: 'Flame-seared Mediterranean tiger prawns, chili garlic butter, toasted artisan focaccia.',
    price: 26,
    priceDisplay: '$26',
    category: 'Seafood',
    badge: '🔥 Sizzling',
    rating: '4.8',
    prepTime: '14 min',
    tags: ['Flame-Seared', 'Garlic Butter'],
    img: 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=800&q=80',
  },

  // Desserts & Sweets
  {
    id: 'special-pistachio-tiramisu',
    name: 'Artisan Pistachio Tiramisu',
    subtitle: 'Espresso-soaked ladyfingers, velvety mascarpone cream, Sicilian roasted pistachio praline.',
    price: 14,
    priceDisplay: '$14',
    category: 'Desserts',
    badge: '🍰 House Made',
    rating: '5.0',
    prepTime: 'Instant',
    tags: ['Sweet', 'Italian Classic'],
    img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'special-lava-cake',
    name: 'Molten Valrhona Lava Cake',
    subtitle: 'Warm 70% dark chocolate cake with flowing molten core, served with Tahitian vanilla bean gelato.',
    price: 15,
    priceDisplay: '$15',
    category: 'Desserts',
    badge: '🍫 Indulgent',
    rating: '4.9',
    prepTime: '10 min',
    tags: ['Warm', 'Chocolate'],
    img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
  },
];

const CATEGORIES = [
  'All Dishes',
  'Steaks & Grills',
  'Artisan Pizzas',
  'Gourmet Burgers',
  'Handmade Pastas',
  'Seafood',
  'Desserts',
];

/**
 * Premium Luxury Restaurant Menu Card
 */
function EnhancedDishCard({ dish, onAddToCart, isInCart, cartQty = 0 }) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    sound.playPop();
    setJustAdded(true);
    if (onAddToCart) {
      onAddToCart(dish);
    }
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="group relative bg-[#110D0A] rounded-3xl border border-white/10 hover:border-[#FF5500]/60 overflow-hidden flex flex-col justify-between shadow-[0_15px_40px_rgba(0,0,0,0.7)] hover:shadow-[0_20px_55px_rgba(255,85,0,0.22)] hover:-translate-y-1.5 transition-all duration-300 select-none"
    >
      {/* Top Ambient Highlight Gradient */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#FFA000]/10 via-transparent to-transparent pointer-events-none z-10" />

      {/* =========================================================================
          1. DISH PHOTO AREA WITH SMART BADGES & VIGNETTE
      ========================================================================= */}
      <div className="relative w-full h-56 sm:h-60 overflow-hidden bg-black/40">
        {/* Top Badges */}
        <div className="absolute top-3.5 inset-x-3.5 z-20 flex items-center justify-between pointer-events-none">
          {/* Badge 1: Quality Tag */}
          <span className="px-3 py-1 rounded-full bg-[#0E0A08]/85 backdrop-blur-md border border-[#FFA000]/40 text-[#FFA000] text-[11px] font-bold tracking-wide shadow-md">
            {dish.badge}
          </span>

          {/* Badge 2: Rating & Prep Time */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-white text-[11px] font-semibold">
            <Star className="w-3.5 h-3.5 text-[#FFA000] fill-[#FFA000]" />
            <span>{dish.rating}</span>
          </div>
        </div>

        {/* High-Resolution Food Image */}
        <img
          src={dish.img}
          alt={dish.name}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out filter brightness-105 contrast-105"
        />

        {/* Bottom Smooth Feather Mask into Card Body */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#110D0A] via-[#110D0A]/70 to-transparent z-10 pointer-events-none" />
      </div>

      {/* =========================================================================
          2. CARD CONTENT: TITLE, SUBTITLE & CULINARY TAGS
      ========================================================================= */}
      <div className="relative z-20 px-5 sm:px-6 pt-2 pb-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Dish Title */}
          <h3 className="font-serif font-bold text-xl sm:text-2xl text-white group-hover:text-[#FFA000] transition-colors leading-tight">
            {dish.name}
          </h3>

          {/* Subtitle / Ingredients Description */}
          <p className="font-sans text-xs sm:text-sm text-[#C9C3BC] mt-2 font-normal leading-relaxed line-clamp-2">
            {dish.subtitle}
          </p>

          {/* Culinary Tags */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            {dish.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-[10px] sm:text-[11px] text-[#D8D0C8] font-medium"
              >
                {tag}
              </span>
            ))}
            <span className="text-[11px] text-[#A69E96] flex items-center gap-1 ml-auto">
              <Clock className="w-3 h-3 text-[#FFA000]" />
              {dish.prepTime}
            </span>
          </div>
        </div>

        {/* =========================================================================
            3. CARD FOOTER: LUMINOUS PRICE & ACTION ORDER BUTTON
        ========================================================================= */}
        <div className="pt-5 mt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
          {/* Bold Luminous Price */}
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-[#A69E96] font-semibold">
              Price
            </span>
            <span className="font-sans font-black text-2xl sm:text-[26px] text-[#FFA000] tracking-tight drop-shadow-[0_2px_12px_rgba(255,164,56,0.35)] leading-tight">
              {dish.priceDisplay}
            </span>
          </div>

          {/* Interactive Action Button */}
          {isDishSoldOut(dish.id) ? (
            <span className="px-4 py-2 rounded-full bg-red-950/60 border border-red-500/40 text-red-400 font-bold text-xs uppercase tracking-wider">
              Sold Out Today
            </span>
          ) : (
            <button
              onClick={handleAdd}
              className={`group/btn px-5 py-2.5 sm:px-6 sm:py-2.5 rounded-full font-sans font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-md transform active:scale-95 ${
                justAdded || isInCart
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_4px_18px_rgba(16,185,129,0.4)]'
                  : 'bg-gradient-to-r from-[#FF5500] to-[#E64A00] hover:from-[#FFA000] hover:to-[#FF5500] text-white shadow-[0_4px_18px_rgba(255,85,0,0.4)] hover:shadow-[0_6px_25px_rgba(255,85,0,0.6)] hover:scale-105'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Added ✓</span>
                </>
              ) : isInCart ? (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>In Cart ({cartQty})</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[3] group-hover/btn:rotate-90 transition-transform" />
                  <span>Order Now</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Main Standalone Unified Menu Section (Anchored at #menu)
 */
export default function SpecialDishesGrid({
  onAddToCart,
  cart = [],
  className = '',
  onNavigateMenu,
  onSelectDish,
  cms,
}) {
  const [activeCategory, setActiveCategory] = useState('All Dishes');
  const secCfg = cms?.homeSections?.specialDishes || {};
  const menuCfg = cms?.pages?.menuPage || {};
  const accent = secCfg.accentColor || cms?.themeColor || '#FF5500';

  const customDishes = Array.isArray(menuCfg.customDishes) ? menuCfg.customDishes : [];
  const overrides = menuCfg.dishOverrides || {};
  const hiddenIds = menuCfg.hiddenDishIds || [];

  const mergedDishes = [
    ...customDishes.map((d) => ({
      ...d,
      subtitle: d.subtitle || d.description || 'Signature freshly prepared dish.',
      priceDisplay: d.priceDisplay || `$${d.price}`,
      category: d.category || 'Special Dishes',
      rating: d.rating || '4.9',
      prepTime: d.prepTime || '18 min',
      tags: d.tags || ['Chef Special'],
    })),
    ...DISHES_CATALOG.filter((d) => !hiddenIds.includes(d.id)).map((d) => ({
      ...d,
      ...(overrides[d.id] || {}),
      subtitle: overrides[d.id]?.description || overrides[d.id]?.subtitle || d.subtitle,
    })),
  ];

  const dynamicCategories = Array.from(
    new Set(['All Dishes', ...CATEGORIES.filter((c) => c !== 'All Dishes'), ...customDishes.map((d) => d.category).filter(Boolean)])
  );

  const filteredDishes =
    activeCategory === 'All Dishes'
      ? mergedDishes
      : mergedDishes.filter((d) => (d.category || '').toLowerCase() === activeCategory.toLowerCase());

  return (
    <section
      id="menu"
      className={`relative bg-[#070504] py-20 px-4 sm:px-6 lg:px-8 overflow-hidden select-none scroll-mt-20 ${className}`}
    >
      {/* Top Hairline Sweeping Horizontal Gold Arc */}
      <div className="max-w-6xl mx-auto h-px bg-gradient-to-r from-transparent via-[#FFA000]/35 to-transparent mb-14" />

      {/* Central Soft Warm Radial Spotlight */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,85,0,0.08)_0%,transparent_68%)] pointer-events-none" />

      {/* Floating Basil Leaf Accent in Background */}
      <div className="absolute top-16 left-6 md:left-16 w-9 h-9 pointer-events-none opacity-50 filter blur-[0.6px] rotate-[-20deg]">
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
          <path d="M12 46C14 22 34 10 54 12C52 34 38 50 12 46Z" fill="#3BA220" />
          <path d="M16 42C24 30 36 22 50 16" stroke="#52C432" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </svg>
      </div>

      <div className="absolute bottom-20 right-8 md:right-20 w-8 h-8 pointer-events-none opacity-50 filter blur-[0.8px] rotate-[35deg]">
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
          <path d="M12 46C14 22 34 10 54 12C52 34 38 50 12 46Z" fill="#3BA220" />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* =========================================================================
            CENTERED TITLE BLOCK (With Scrollwork Flourishes & Gold Accents)
        ========================================================================= */}
        <div className="text-center mb-12">
          {/* Symmetrical Vintage Gold Scrollwork Flourishes + Serif Heading */}
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <GoldScrollworkFlourish className="text-[#FFA000]/80 w-10 sm:w-14 h-4 sm:h-5 shrink-0" />
            
            <h2 className="font-serif italic font-bold text-3xl sm:text-4xl md:text-5xl tracking-tight leading-tight">
              <span className="text-white">{secCfg.heading || 'Our Special Dishes'}</span>
            </h2>

            <GoldScrollworkFlourish className="text-[#FFA000]/80 w-10 sm:w-14 h-4 sm:h-5 shrink-0 transform scale-x-[-1]" />
          </div>

          {/* Thin Gold Horizontal Lines flanking Light-Gray Subtitle */}
          <div className="flex items-center justify-center gap-3 mt-3">
            <span className="w-8 sm:w-12 h-px bg-[#FFA000]/50" />
            <p className="text-xs md:text-sm tracking-wide text-[#D4CFC9] font-sans font-light">
              {secCfg.subtitle || 'Taste the Best of Our Artisanal Cuisine'}
            </p>
            <span className="w-8 sm:w-12 h-px bg-[#FFA000]/50" />
          </div>

          {/* Category Filter Pills Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mt-8 max-w-4xl mx-auto">
            {dynamicCategories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    sound.playPop();
                    setActiveCategory(cat);
                  }}
                  className={`text-xs sm:text-sm px-4 sm:px-5 py-2 rounded-full border transition-all cursor-pointer font-medium ${
                    active
                      ? 'bg-gradient-to-r from-[#FF5500] to-[#E64A00] text-black font-bold border-[#FF5500] shadow-[0_4px_16px_rgba(255,85,0,0.45)] scale-105'
                      : 'bg-[#120F0D] text-neutral-300 hover:text-white border-white/10 hover:border-[#FF5500]/40 hover:bg-[#181310]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            RESPONSIVE CARD GRID: 3 COLUMNS OF PREMIUM MENU CARDS
        ========================================================================= */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch"
        >
          <AnimatePresence>
            {filteredDishes.map((dish) => {
              const cartItem = (cart || []).find((c) => c.id === dish.id);
              const isInCart = Boolean(cartItem);
              const cartQty = cartItem?.qty || 0;

              return (
                <div
                  key={dish.id}
                  onClick={() => {
                    if (onSelectDish) onSelectDish(dish.id);
                  }}
                  className="cursor-pointer"
                >
                  <EnhancedDishCard
                    dish={dish}
                    onAddToCart={onAddToCart}
                    isInCart={isInCart}
                    cartQty={cartQty}
                  />
                </div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Section Gateway to Full Dedicated Menu Page */}
        <div className="mt-14 text-center">
          <button
            onClick={() => {
              sound.playPop();
              if (onNavigateMenu) onNavigateMenu();
            }}
            style={{ background: `linear-gradient(to right, ${accent}, #FFA000)` }}
            className="px-8 py-4 rounded-full text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-[#FF5500]/20 inline-flex items-center gap-2 cursor-pointer group"
          >
            <span>{secCfg.viewMenuBtnText || 'Explore Complete 30+ Dish Grand Menu Catalog'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Bottom Hairline Sweeping Horizontal Gold Arc */}
      <div className="max-w-6xl mx-auto h-px bg-gradient-to-r from-transparent via-[#FFA000]/35 to-transparent mt-16" />
    </section>
  );
}
