import React, { useState } from 'react';
import { Plus, ArrowRight, Users, Check, ChefHat, Car, Home, Camera, Sparkles } from 'lucide-react';
import { sound } from '../../utils/audio';
import DishImageUploaderModal from './DishImageUploaderModal';

// Custom SVG Doodles matching the exact reference image
function CrownDoodle() {
  return (
    <svg width="34" height="28" viewBox="0 0 34 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#F8B12C]">
      <path
        d="M3 10L8 23H26L31 10L22 17L17 5L12 17L3 10Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="3" cy="8" r="1.5" fill="currentColor" />
      <circle cx="17" cy="3.5" r="1.5" fill="currentColor" />
      <circle cx="31" cy="8" r="1.5" fill="currentColor" />
      {/* Tiny spark doodles */}
      <path d="M7 3L6 1M27 3L28 1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ScooterDoodle() {
  return (
    <svg width="42" height="30" viewBox="0 0 42 30" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#F8B12C]">
      {/* Back wheel */}
      <circle cx="9" cy="22" r="5" stroke="currentColor" strokeWidth="2.2" />
      {/* Front wheel */}
      <circle cx="33" cy="22" r="5" stroke="currentColor" strokeWidth="2.2" />
      {/* Delivery box on rear */}
      <rect x="3" y="7" width="10" height="9" rx="1.5" stroke="currentColor" strokeWidth="2" />
      {/* Scooter frame */}
      <path
        d="M9 22H23L27 12H32M30 12L31 8H35"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Speed dash marks */}
      <path d="M1 18H-2M0 14H-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function StarDoodle() {
  return (
    <svg width="36" height="34" viewBox="0 0 36 34" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#F8B12C]">
      {/* 5-pointed doodle star */}
      <path
        d="M18 3L21.5 12L31 13L23.5 19.5L26 29L18 24L10 29L12.5 19.5L5 13L14.5 12L18 3Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Orbit doodle arrow */}
      <path
        d="M32 23C34 26 31 31 24 31C18 31 16 28 17 26"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="2 3"
      />
      <path d="M30 20L33 24L35 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function BentoOrderingHub({ onAddToCart, onOpenOrder }) {
  const [activeTrackerStep, setActiveTrackerStep] = useState(1); // 0: Confirmed, 1: Preparing, 2: On the way, 3: Delivered
  const [editingDish, setEditingDish] = useState(null);
  const [justAdded, setJustAdded] = useState({});

  // Custom user-uploaded transparent cutout overrides (stored per dish id)
  const [customDishImages, setCustomDishImages] = useState({});

  const defaultBestsellers = [
    {
      id: "crunch-bs-1",
      name: "Crispy Chicken Bucket",
      price: 12.99,
      badge: "BESTSELLER",
      defaultImage: "/images/crunch/cutouts/bucket_cutout.png",
      fallbackImage: "/images/crunch/food_bucket.jpg"
    },
    {
      id: "crunch-bs-2",
      name: "Spicy Crunch Burger",
      price: 9.49,
      badge: "BESTSELLER",
      defaultImage: "/images/crunch/cutouts/burger_cutout.png",
      fallbackImage: "/images/crunch/food_burger.jpg"
    },
    {
      id: "crunch-bs-3",
      name: "Korean BBQ Wings",
      price: 11.49,
      badge: "BESTSELLER",
      defaultImage: "/images/crunch/cutouts/wings_cutout.png",
      fallbackImage: "/images/crunch/food_wings.jpg"
    },
    {
      id: "crunch-bs-4",
      name: "Chicken Tenders",
      price: 8.99,
      badge: null, // Card 4 in reference has no badge
      defaultImage: "/images/crunch/cutouts/tenders_cutout.png",
      fallbackImage: "/images/crunch/food_tenders.jpg"
    },
  ];

  const familyBundles = [
    {
      id: "crunch-bundle-1",
      badge: "FAMILY FEAST",
      title: "Family Feast",
      items: [
        "10 PCS Chicken",
        "+ 2 Large Sides",
        "+ 4 Drinks",
      ],
      price: 29.99,
      defaultImage: "/images/crunch/cutouts/feast_cutout.png",
      fallbackImage: "/images/crunch/bundle_feast.jpg"
    },
    {
      id: "crunch-bundle-2",
      badge: "MEGA BUNDLE",
      title: "Mega Bundle",
      items: [
        "15 PCS Chicken",
        "+ 3 Large Sides",
        "+ 6 Drinks",
      ],
      price: 42.99,
      defaultImage: "/images/crunch/cutouts/mega_cutout.png",
      fallbackImage: "/images/crunch/bundle_mega.jpg"
    },
  ];

  const getDishImage = (dish) => {
    return customDishImages[dish.id] || dish.defaultImage || dish.fallbackImage;
  };

  const handleApplyCutout = (dishId, transparentPng) => {
    setCustomDishImages((prev) => ({
      ...prev,
      [dishId]: transparentPng,
    }));
    sound.playChime();
  };

  const handleResetDefault = (dishId) => {
    setCustomDishImages((prev) => {
      const next = { ...prev };
      delete next[dishId];
      return next;
    });
  };

  const triggerAddToCart = (dish) => {
    sound.playPop();
    const currentImg = getDishImage(dish);
    onAddToCart({
      id: dish.id,
      name: dish.name || dish.title,
      priceDisplay: `$${dish.price.toFixed(2)}`,
      usd: dish.price,
      img: currentImg,
    });

    // Temporary checkmark feedback
    setJustAdded((prev) => ({ ...prev, [dish.id]: true }));
    setTimeout(() => {
      setJustAdded((prev) => ({ ...prev, [dish.id]: false }));
    }, 900);
  };

  return (
    <section id="crunch-menu" className="py-12 sm:py-16 bg-[#070504] text-white border-t border-white/[0.06] select-none relative">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
        
        {/* =========================================================================
            TIER 1: FEATURED BESTSELLERS (4-Column Grid)
        ========================================================================= */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {defaultBestsellers.map((item) => {
            const currentImg = getDishImage(item);
            const isAdded = justAdded[item.id];

            return (
              <div
                key={item.id}
                className="bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/50 rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 shadow-[0_8px_24px_rgba(0,0,0,0.6)] group relative overflow-hidden"
              >
                {/* Image Container with Transparent Floating Food Object */}
                <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-transparent mb-2.5 flex items-center justify-center">
                  <img
                    src={currentImg}
                    alt={item.name}
                    className="w-full h-full object-contain filter drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)] group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Bestseller Badge */}
                  {item.badge && (
                    <span className="absolute top-1.5 left-1.5 bg-[#F8B12C] text-black text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider shadow-sm">
                      {item.badge}
                    </span>
                  )}

                  {/* Upload Custom Image & Auto-Remove Background Button */}
                  <button
                    onClick={() => setEditingDish(item)}
                    title="Upload image — Background will be auto-removed!"
                    className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-black/60 hover:bg-[#FF5500] text-stone-300 hover:text-white opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-sm"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Title, Culinary Tag, Price & Orange (+) Button */}
                <div>
                  <div className="flex items-center gap-1.5 text-[9px] text-[#F8B12C] mb-0.5">
                    <span className="font-bold">★ 4.9</span>
                    <span className="text-neutral-500">•</span>
                    <span className="text-neutral-400 font-light truncate">Chef's Gourmet Secret</span>
                  </div>

                  <h3 className="font-bold text-xs sm:text-sm text-white group-hover:text-[#FF5500] transition truncate">
                    {item.name}
                  </h3>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-bold text-sm sm:text-base text-[#FF5500]">
                      ${item.price.toFixed(2)}
                    </span>

                    <button
                      onClick={() => triggerAddToCart(item)}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-[0_2px_10px_rgba(255,85,0,0.45)] ${
                        isAdded
                          ? 'bg-[#F8B12C] text-black scale-105'
                          : 'bg-[#FF5500] hover:bg-[#E64A00] text-white hover:scale-110 active:scale-95'
                      }`}
                      aria-label={`Add ${item.name} to order`}
                    >
                      {isAdded ? (
                        <Check className="w-4 h-4 stroke-[3]" />
                      ) : (
                        <Plus className="w-4 h-4 stroke-[2.8]" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* =========================================================================
            TIER 2: FAMILY BUNDLES SHOWCASE (Header + 2 Wide Bundle Cards)
        ========================================================================= */}
        <div className="space-y-3.5">
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-white stroke-[2]" />
              <h3 className="font-bold text-lg sm:text-xl text-white tracking-tight">
                Family Bundles
              </h3>
              <span className="font-script italic text-[#F8B12C] text-sm sm:text-base ml-1">
                Perfect for sharing!
              </span>
            </div>

            <button
              onClick={() => {
                sound.playPop();
                if (onOpenOrder) onOpenOrder();
              }}
              className="flex items-center gap-1 text-xs font-bold text-[#FF5500] hover:text-[#E64A00] transition cursor-pointer"
            >
              <span>View all</span>
              <span className="text-sm font-bold">&gt;</span>
            </button>
          </div>

          {/* 2 Wide Horizontal Bundle Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {familyBundles.map((bundle) => {
              const currentImg = getDishImage(bundle);
              return (
                <div
                  key={bundle.id}
                  className="bg-[#120F0D] border border-white/[0.08] hover:border-[#F8B12C]/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.6)] relative overflow-hidden group"
                >
                  {/* Left: Badge, Item Bullets, Price */}
                  <div className="space-y-2 flex-1 z-10">
                    <span className="inline-block bg-[#F8B12C] text-black text-[9.5px] font-black px-2.5 py-0.5 rounded uppercase tracking-wider shadow-sm">
                      {bundle.badge}
                    </span>

                    <div className="space-y-0.5 text-xs text-stone-300 font-medium">
                      {bundle.items.map((line, idx) => (
                        <p key={idx} className="leading-snug">{line}</p>
                      ))}
                    </div>

                    <div className="pt-1">
                      <span className="font-bold text-xl sm:text-2xl text-[#ff6a00]">
                        ${bundle.price.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Right: Cutout Feast Photo + Circular White Arrow Button */}
                  <div className="relative w-36 sm:w-48 h-28 sm:h-32 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      src={currentImg}
                      alt={bundle.title}
                      className="w-full h-full object-contain filter drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)] group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Camera Upload Trigger */}
                    <button
                      onClick={() => setEditingDish(bundle)}
                      title="Upload photo — Background will be auto-removed"
                      className="absolute top-1 right-1 p-1 rounded-lg bg-black/60 hover:bg-[#FF5500] text-stone-300 hover:text-white opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-sm"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>

                    {/* Floating White Circular Arrow Button */}
                    <button
                      onClick={() => triggerAddToCart(bundle)}
                      className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white hover:bg-[#F8B12C] text-black flex items-center justify-center font-bold shadow-lg transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                      aria-label={`Order ${bundle.title}`}
                    >
                      <ArrowRight className="w-4 h-4 stroke-[2.6]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            TIER 3: SPLIT FEATURE ROW (Chef Specials & Weekend Crunch Fest)
        ========================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Card 1: Chef Specials with Lime Crown & Doodles */}
          <div className="bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 relative overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.6)] group">
            
            {/* Neon Lime Hand-Drawn Crown SVG Doodle */}
            <div className="absolute top-3.5 right-36 sm:right-44 text-[#F8B12C] opacity-90 pointer-events-none">
              <CrownDoodle />
            </div>

            {/* Left Content */}
            <div className="space-y-1 flex-1 z-10">
              <h3 className="font-bold text-lg sm:text-xl text-white tracking-tight">
                Chef Specials
              </h3>
              <p className="text-xs text-stone-300 font-script flex items-center gap-1.5">
                <span>Made with</span>
                <span className="text-red-500 text-sm">❤️</span>
                <span>by our chefs</span>
              </p>

              <div className="pt-2">
                <h4 className="font-bold text-sm sm:text-base text-white">
                  Hot Honey Chicken
                </h4>
                <p className="text-[11.5px] text-stone-400 leading-snug mt-0.5">
                  Crispy chicken drizzled with hot honey glaze
                </p>
                <p className="font-bold text-base sm:text-lg text-[#ff6a00] mt-1.5">
                  $10.99
                </p>
              </div>
            </div>

            {/* Right Food Bowl + Orange (+) Button */}
            <div className="relative w-32 sm:w-36 h-28 sm:h-32 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src={customDishImages['crunch-spec-1'] || "/images/crunch/cutouts/hothoney_cutout.png"}
                alt="Hot Honey Chicken"
                className="w-full h-full object-contain filter drop-shadow-[0_12px_22px_rgba(0,0,0,0.9)] group-hover:scale-105 transition-transform duration-500"
              />

              {/* Upload Cutout Trigger */}
              <button
                onClick={() => setEditingDish({ id: 'crunch-spec-1', name: 'Hot Honey Chicken', price: 10.99 })}
                title="Upload photo — Background will be auto-removed"
                className="absolute top-1 right-1 p-1 rounded-lg bg-black/60 hover:bg-[#FF5500] text-stone-300 hover:text-white opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-sm"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => triggerAddToCart({ id: 'crunch-spec-1', name: 'Hot Honey Chicken', price: 10.99 })}
                className="absolute bottom-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FF5500] hover:bg-[#E64A00] text-white flex items-center justify-center font-bold shadow-[0_2px_10px_rgba(255,85,0,0.45)] hover:scale-110 active:scale-95 transition-all cursor-pointer"
                aria-label="Add Hot Honey Chicken"
              >
                {justAdded['crunch-spec-1'] ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : (
                  <Plus className="w-4 h-4 stroke-[2.8]" />
                )}
              </button>
            </div>
          </div>

          {/* Card 2: WEEKEND CRUNCH FEST (Solid Bright Orange Banner with Chalk Strokes) */}
          <div className="bg-[#FF5500] rounded-2xl p-5 sm:p-6 text-white relative overflow-hidden flex items-center justify-between gap-4 shadow-xl group">
            
            {/* White chalk dash burst lines (///) */}
            <div className="absolute top-2.5 right-36 sm:right-40 text-white/50 font-mono text-base tracking-widest pointer-events-none select-none">
              ///
            </div>
            <div className="absolute bottom-2.5 left-48 text-white/50 font-mono text-base tracking-widest pointer-events-none select-none">
              ///
            </div>

            {/* Left Content */}
            <div className="space-y-2 z-10 flex-1">
              <h3 className="font-black text-2xl sm:text-3xl uppercase leading-[1.05] tracking-tight">
                WEEKEND <br />
                CRUNCH FEST
              </h3>
              <p className="text-xs sm:text-[13px] font-semibold text-white/95">
                Up to 25% OFF on selected items
              </p>
              <div className="pt-1">
                <button
                  onClick={() => triggerAddToCart({ id: 'crunch-fest-promo', name: 'Weekend Crunch Fest Platter', price: 14.99 })}
                  className="bg-[#F8B12C] hover:bg-white text-black font-black text-xs px-5 py-2.5 rounded-full shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  Order Now
                </button>
              </div>
            </div>

            {/* Right Fried Chicken Board Cutout */}
            <div className="relative w-32 sm:w-40 h-28 sm:h-32 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src={customDishImages['crunch-fest-promo'] || "/images/crunch/cutouts/crunchfest_cutout.png"}
                alt="Weekend Crunch Fest Chicken"
                className="w-full h-full object-contain filter drop-shadow-[0_12px_22px_rgba(0,0,0,0.4)] group-hover:scale-105 transition-transform duration-500"
              />

              {/* Upload Cutout Trigger */}
              <button
                onClick={() => setEditingDish({ id: 'crunch-fest-promo', name: 'Weekend Crunch Fest', price: 14.99 })}
                title="Upload photo — Background will be auto-removed"
                className="absolute top-1 right-1 p-1 rounded-lg bg-black/60 hover:bg-[#F8B12C] hover:text-black text-white opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-sm"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

        {/* =========================================================================
            TIER 4: INTERACTIVE UTILITY ROW (Tracker & Loyalty)
        ========================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Card 1: Live Order Tracker with Scooter Doodle */}
          <div className="bg-[#120F0D] border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_8px_24px_rgba(0,0,0,0.6)]">
            
            {/* Top Row: Title, Subtitle & Lime Delivery Scooter Doodle */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-white tracking-tight">
                  Live Order Tracker
                </h3>
                <p className="text-xs text-[#F8B12C] font-script">
                  Your order is on the way!
                </p>
              </div>

              {/* Delivery Scooter Doodle */}
              <div className="opacity-95">
                <ScooterDoodle />
              </div>
            </div>

            {/* Stepper (Confirmed, Preparing, On the way, Delivered) */}
            <div className="grid grid-cols-4 gap-2 pt-2 text-center relative">
              {/* Connecting Dotted Line */}
              <div className="absolute top-4 left-6 right-6 border-b border-dashed border-white/20 -z-0" />

              {[
                { label: "Confirmed", icon: Check },
                { label: "Preparing", icon: ChefHat },
                { label: "On the way", icon: Car },
                { label: "Delivered", icon: Home },
              ].map((step, idx) => {
                const IconComponent = step.icon;
                const isPassed = idx <= activeTrackerStep;
                const isCurrent = idx === activeTrackerStep;

                return (
                  <button
                    key={step.label}
                    onClick={() => {
                      sound.playPop();
                      setActiveTrackerStep(idx);
                    }}
                    className="flex flex-col items-center group relative z-10 cursor-pointer focus:outline-none"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        isCurrent
                          ? 'bg-[#FF5500] text-white shadow-[0_0_12px_rgba(255,85,0,0.6)] scale-110 ring-2 ring-[#FF5500]/40'
                          : isPassed
                          ? 'bg-[#F8B12C] text-black font-bold'
                          : 'bg-[#1e222d] text-stone-500'
                      }`}
                    >
                      <IconComponent className="w-4 h-4 stroke-[2.4]" />
                    </div>
                    <span
                      className={`text-[10px] sm:text-[11px] mt-2 font-medium ${
                        isCurrent
                          ? 'text-[#ff6a00] font-bold'
                          : isPassed
                          ? 'text-white'
                          : 'text-stone-500'
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Row: ETA & Track Button */}
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
              <span className="text-xs font-bold text-[#ff6a00]">
                ETA: 18–22 min
              </span>

              <button
                onClick={() => {
                  sound.playPop();
                  if (onOpenOrder) onOpenOrder();
                }}
                className="px-4 py-1.5 bg-white/5 hover:bg-[#FF5500] hover:border-[#FF5500] text-stone-200 hover:text-white text-xs font-semibold rounded-xl border border-white/10 transition-colors cursor-pointer"
              >
                Track Order
              </button>
            </div>
          </div>

          {/* Card 2: Crunch Rewards with Star Doodle */}
          <div className="bg-[#120F0D] border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.6)]">
            
            {/* Top Row: Title, Subtitle & Lime Star Doodle */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-white tracking-tight">
                  Crunch Rewards
                </h3>
                <p className="text-xs text-[#F8B12C] font-script">
                  Earn points. Get delicious!
                </p>
              </div>

              {/* Star Doodle */}
              <div className="opacity-95">
                <StarDoodle />
              </div>
            </div>

            {/* Recessed Points Sub-Card */}
            <div className="bg-black/30 border border-white/[0.05] rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block tracking-wider">
                    Your Points
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#ff6a00]">
                      1,250
                    </span>
                    <span className="w-4 h-4 rounded-full bg-amber-500/30 border border-amber-400 flex items-center justify-center text-[10px] text-amber-300">
                      ★
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block tracking-wider">
                    Next Reward
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5 justify-end">
                    <span className="text-sm sm:text-base font-bold text-stone-200">
                      2,000 pts
                    </span>
                    <Sparkles className="w-4 h-4 text-[#F8B12C]" />
                  </div>
                </div>
              </div>

              {/* Progress Bar (62.5% filled) */}
              <div className="w-full bg-white/10 h-2 sm:h-2.5 rounded-full overflow-hidden p-0.5">
                <div className="bg-[#F8B12C] h-full rounded-full w-[62.5%] transition-all duration-700 shadow-[0_0_8px_rgba(248,177,44,0.4)]" />
              </div>
            </div>

            {/* Bottom Row: View Rewards Button */}
            <div className="flex justify-end pt-1">
              <button
                onClick={() => {
                  sound.playChime();
                  if (onOpenOrder) onOpenOrder();
                }}
                className="px-4 py-1.5 bg-white/5 hover:bg-[#F8B12C] hover:text-black text-stone-200 text-xs font-semibold rounded-xl border border-white/10 transition-colors cursor-pointer"
              >
                View Rewards
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Dish Image Uploader & In-Browser Background Remover Modal */}
      <DishImageUploaderModal
        dish={editingDish}
        isOpen={Boolean(editingDish)}
        onClose={() => setEditingDish(null)}
        onApplyCutout={handleApplyCutout}
        onResetDefault={handleResetDefault}
      />
    </section>
  );
}
