import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, ArrowRight, CheckCircle2, ChefHat, Car, Home, Gift, Coins, ChevronRight } from 'lucide-react';
import { sound } from '../../utils/audio';
import OffersBentoGrid from './OffersBentoGrid';

// Chalk Doodles SVGs matching the reference image style
function CrownDoodle({ className = "w-7 h-7 text-[#FF5500]" }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 30h28l-3-18-8 10-7-14-7 14-8-10 3 18z" />
      <circle cx="6" cy="11" r="1.5" fill="currentColor" />
      <circle cx="13" cy="7" r="1.5" fill="currentColor" />
      <circle cx="20" cy="5" r="1.5" fill="currentColor" />
      <circle cx="27" cy="7" r="1.5" fill="currentColor" />
      <circle cx="34" cy="11" r="1.5" fill="currentColor" />
    </svg>
  );
}

function VeggieDoodle({ className = "w-7 h-7 text-[#FF5500]" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 28c0-4 2-8 4-8s4 4 4 8" />
      <path d="M16 20c-3-2-6-6-4-10 2-4 7-4 8 0 2 4-1 8-4 10z" />
      <path d="M10 12c-2 2-2 5 0 7" />
      <path d="M22 12c2 2 2 5 0 7" />
    </svg>
  );
}

function ScooterDoodle({ className = "w-10 h-8 text-[#FF5500]" }) {
  return (
    <svg viewBox="0 0 48 36" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="10" cy="28" r="6" />
      <circle cx="38" cy="28" r="6" />
      <path d="M10 28h16l4-14h8" />
      <path d="M38 14h-5" />
      <path d="M26 28v-9l-8-3" />
      <path d="M16 16h6" />
      {/* delivery box */}
      <rect x="6" y="8" width="10" height="9" rx="1.5" />
      <path d="M2 13h4" />
      <path d="M3 10h3" />
    </svg>
  );
}

function StarBurstDoodle({ className = "w-8 h-8 text-[#FF5500]" }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 3l4 8 9 2-6 7 1 9-8-4-8 4 1-9-6-7 9-2 4-8z" />
      <path d="M30 6l3-3" />
      <path d="M33 11l4 1" />
    </svg>
  );
}

function SunburstRays({ className = "w-12 h-12 text-white/80" }) {
  return (
    <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className={className}>
      <line x1="22" y1="4" x2="22" y2="12" />
      <line x1="10" y1="9" x2="16" y2="15" />
      <line x1="4" y1="22" x2="12" y2="22" />
      <line x1="34" y1="9" x2="28" y2="15" />
      <line x1="40" y1="22" x2="32" y2="22" />
    </svg>
  );
}

export default function CrunchDealsSection({ onAddToCart, onOpenCart, onOpenReserve, onNavigateOffers, onSelectBundle, cms }) {
  const [activeStep, setActiveStep] = useState(1); // 0=Confirmed, 1=Preparing, 2=On the way, 3=Delivered
  const [points, setPoints] = useState(1250);
  const [toastMessage, setToastMessage] = useState(null);
  const dealsCfg = cms?.homeSections?.deals || {};
  const cmsBundles = cms?.pages?.offersPage?.bundles;
  const accent = dealsCfg.accentColor || cms?.themeColor || '#FF5500';

  const bestsellers = Array.isArray(dealsCfg.bestsellers) ? dealsCfg.bestsellers : [
    {
      id: 'crunch-bucket-1',
      name: 'Crispy Chicken Bucket',
      price: 12.99,
      image: '/images/crunch/bestseller_bucket.jpg',
      badge: 'BESTSELLER',
      desc: 'Signature crispy golden bone-in chicken.',
    },
    {
      id: 'crunch-burger-1',
      name: 'Spicy Crunch Burger',
      price: 9.49,
      image: '/images/crunch/bestseller_burger.jpg',
      badge: 'BESTSELLER',
      desc: 'Fried breast, spicy slaw, pickles, brioche.',
    },
    {
      id: 'crunch-wings-1',
      name: 'Korean BBQ Wings',
      price: 11.49,
      image: '/images/crunch/bestseller_wings.jpg',
      badge: 'BESTSELLER',
      desc: 'Glazed with spicy Korean gochujang sauce.',
    },
    {
      id: 'crunch-tenders-1',
      name: 'Chicken Tenders',
      price: 8.99,
      image: '/images/crunch/bestseller_tenders.jpg',
      badge: 'BESTSELLER',
      desc: 'Hand-breaded whole white breast tenders.',
    },
  ];

  const bundles = Array.isArray(cmsBundles)
    ? cmsBundles.map((b) => ({
        id: b.id,
        name: b.name,
        tag: b.badge || b.name?.toUpperCase() || 'COMBO DEAL',
        items: b.includes || [b.serves || 'Chef Selected Feast'],
        price: Number(b.usd || String(b.discountPrice || '39').replace(/[^0-9.]/g, '')) || 39,
        image: b.img || '/images/crunch/bundle_feast.jpg',
      }))
    : [
        {
          id: 'bundle-family-feast',
          name: 'Family Feast',
          tag: 'FAMILY FEAST',
          items: ['10 PCS Chicken', '+ 2 Large Sides', '+ 4 Drinks'],
          price: 29.99,
          image: '/images/crunch/bundle_feast.jpg',
        },
        {
          id: 'bundle-mega-bundle',
          name: 'Mega Bundle',
          tag: 'MEGA BUNDLE',
          items: ['15 PCS Chicken', '+ 3 Large Sides', '+ 6 Drinks'],
          price: 42.99,
          image: '/images/crunch/bundle_mega.jpg',
        },
      ];

  const handleAddDish = (dish) => {
    sound.playAdd();
    if (onAddToCart) {
      onAddToCart({
        id: dish.id,
        name: dish.name,
        priceDisplay: `$${dish.price.toFixed(2)}`,
        usd: dish.price,
        img: dish.image,
      });
    }
  };

  const handleStepClick = (idx) => {
    sound.playPop();
    setActiveStep(idx);
  };

  const handleTrackOrder = () => {
    sound.playChime();
    setToastMessage("Order #FL-8924: Rider picked up! ETA 18 minutes.");
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleViewRewards = () => {
    sound.playChime();
    setToastMessage(`You have ${points} Crunch Points! Unlock free tenders at 2,000 pts.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <section id="crunch-deals" className="relative bg-[#070504] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06] overflow-hidden select-none">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-[radial-gradient(circle,rgba(255,85,0,0.06)_0%,transparent_70%)] pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto space-y-12">

        {/* =====================================================================
            SIGNATURE BENTO DEALS & OFFERS (NIKE-STYLE ASYMMETRIC BENTO GRID)
        ===================================================================== */}
        <div>
          <OffersBentoGrid
            onAddToCart={onAddToCart}
            onOpenCart={onOpenCart}
            onOpenReserve={onOpenReserve}
            onSelectBundle={onSelectBundle}
          />

          {/* Section Gateway to Dedicated Offers Page */}
          <div className="pt-6 text-center">
            <button
              onClick={() => {
                sound.playPop();
                if (onNavigateOffers) onNavigateOffers();
              }}
              className="px-8 py-3.5 rounded-full bg-white/[0.06] hover:bg-[#FF5500] hover:text-black text-white font-bold text-xs uppercase tracking-wider transition-all border border-white/10 shadow-lg inline-flex items-center gap-2 cursor-pointer group"
            >
              <span>{dealsCfg.viewAllBtnText || 'Explore All Feasts, Family Bundles & VIP Loyalty Rewards'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* =====================================================================
            ROW 1: BEST SELLERS (4 COLUMNS)
        ===================================================================== */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span style={{ backgroundColor: accent }} className="w-2 h-2 rounded-full animate-ping" />
              <h2 className="text-white font-sans font-bold text-lg sm:text-xl tracking-tight">
                {dealsCfg.bestsellersHeading || 'Popular Bestsellers'}
              </h2>
            </div>
            <span className="text-xs text-white/50 font-medium">{dealsCfg.badgeText || 'Daily Fresh Crunches'}</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {bestsellers.map((item) => (
              <motion.div
                key={item.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="bg-[#120F0D] hover:bg-[#181412] border border-white/[0.07] hover:border-[#FF5500]/50 rounded-2xl p-3 sm:p-4 flex flex-col justify-between transition-all duration-300 shadow-[0_8px_24px_rgba(0,0,0,0.6)] group"
              >
                <div>
                  {/* Neon Lime Bestseller Badge */}
                  <span className="bg-[#FF5500] text-black text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full inline-block mb-2 font-sans shadow-sm">
                    {item.badge}
                  </span>

                  {/* Food Image with Dark Culinary Vignette */}
                  <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-3 bg-black/40">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Title */}
                  <h3 className="font-sans font-bold text-white text-xs sm:text-sm leading-snug group-hover:text-[#FF5500] transition-colors line-clamp-1">
                    {item.name}
                  </h3>
                </div>

                {/* Bottom Row: Price & Orange Circular Plus Button */}
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/[0.05]">
                  <span className="text-[#FF5500] font-sans font-black text-xs sm:text-sm tracking-tight">
                    ${item.price.toFixed(2)}
                  </span>

                  <button
                    onClick={() => handleAddDish(item)}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FF5500] hover:bg-[#E64A00] active:scale-90 text-white flex items-center justify-center font-bold shadow-[0_4px_14px_rgba(255,85,0,0.45)] transition-all cursor-pointer"
                    aria-label={`Add ${item.name} to order`}
                  >
                    <Plus className="w-4 h-4 stroke-[2.8]" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>


        {/* =====================================================================
            ROW 2: FAMILY BUNDLES (PERFECT FOR SHARING!)
        ===================================================================== */}
        <div>
          {/* Section Header with Script Accent & View All */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              {/* People / Family icon */}
              <svg className="w-5 h-5 text-white/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>

              <h2 className="font-serif text-xl sm:text-2xl font-black text-white italic tracking-tight">
                {dealsCfg.familyHeading || 'Family Bundles'}
              </h2>

              <span className="font-script text-[#FF5500] text-sm sm:text-base italic">
                Perfect for sharing!
              </span>
            </div>

            <button
              onClick={() => {
                sound.playPop();
                const el = document.getElementById('menu');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-xs sm:text-sm text-white/60 hover:text-[#FF5500] flex items-center gap-1 font-semibold transition-colors cursor-pointer"
            >
              <span>View all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2 Big Bundle Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {bundles.map((bundle) => (
              <motion.div
                key={bundle.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="bg-[#120F0D] hover:bg-[#161210] border border-white/[0.08] hover:border-[#FF5500]/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.7)] group relative overflow-hidden"
              >
                {/* Left Specs & Price */}
                <div className="flex-1 space-y-1.5 z-10">
                  <span className="bg-[#FF5500] text-black text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full inline-block font-sans">
                    {bundle.tag}
                  </span>

                  <div className="space-y-0.5 text-xs sm:text-sm text-stone-300 font-medium">
                    {bundle.items.map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))}
                  </div>

                  <p className="text-[#FF5500] font-sans font-black text-base sm:text-lg pt-1">
                    ${bundle.price.toFixed(2)}
                  </p>
                </div>

                {/* Right Feast Image + Circular White Arrow Button */}
                <div className="relative flex items-center gap-3">
                  <div className="w-28 sm:w-36 md:w-40 aspect-square rounded-xl overflow-hidden bg-black/40 shadow-inner">
                    <img
                      src={bundle.image}
                      alt={bundle.name}
                      className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  {/* Circular White Arrow Button */}
                  <button
                    onClick={() => handleAddDish(bundle)}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-black hover:bg-[#FF5500] hover:text-white flex items-center justify-center shadow-lg transition-all transform active:scale-90 cursor-pointer flex-shrink-0"
                    aria-label={`Order ${bundle.name}`}
                  >
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>


        {/* =====================================================================
            ROW 3: CHEF SPECIALS & WEEKEND CRUNCH FEST BANNER (SPLIT)
        ===================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
          
          {/* Left: Chef Specials Card */}
          <motion.div
            whileHover={{ y: -3 }}
            className="lg:col-span-5 bg-[#120F0D] border border-white/[0.08] hover:border-white/20 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.7)] relative overflow-hidden group"
          >
            {/* Top Playful Doodles */}
            <div className="absolute top-4 right-5 flex items-center gap-2 opacity-85">
              <CrownDoodle className="w-8 h-8 text-[#FF5500] rotate-6" />
              <VeggieDoodle className="w-6 h-6 text-[#FF5500] -rotate-12" />
            </div>

            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-white tracking-tight">
                Chef Specials
              </h3>
              <p className="text-xs sm:text-sm text-[#FF5500] font-medium mt-0.5">
                Made with ❤️ by our chefs
              </p>

              <div className="mt-4">
                <h4 className="font-sans font-bold text-white text-sm sm:text-base">
                  Hot Honey Chicken
                </h4>
                <p className="text-xs text-stone-400 mt-1 max-w-[220px]">
                  Crispy chicken drizzled with hot honey glaze
                </p>
              </div>
            </div>

            {/* Bottom Dish & Price */}
            <div className="flex items-end justify-between mt-6">
              <span className="text-[#FF5500] font-sans font-black text-base sm:text-lg">
                $10.99
              </span>

              <div className="flex items-center gap-3">
                <div className="w-20 sm:w-24 h-20 sm:h-24 rounded-full overflow-hidden border border-white/10 shadow-lg">
                  <img
                    src="/images/crunch/chef_hot_honey.jpg"
                    alt="Hot Honey Chicken"
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                </div>

                <button
                  onClick={() => handleAddDish({
                    id: 'chef-hot-honey',
                    name: 'Hot Honey Chicken',
                    price: 10.99,
                    image: '/images/crunch/chef_hot_honey.jpg',
                  })}
                  className="w-8 h-8 rounded-full bg-[#FF5500] hover:bg-[#E64A00] active:scale-90 text-white flex items-center justify-center font-bold shadow-[0_4px_12px_rgba(255,85,0,0.4)] transition-all cursor-pointer"
                  aria-label="Add Hot Honey Chicken"
                >
                  <Plus className="w-4 h-4 stroke-[2.8]" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Right: WEEKEND CRUNCH FEST Bold Orange Promo Banner */}
          <motion.div
            whileHover={{ y: -3 }}
            className="lg:col-span-7 bg-gradient-to-r from-[#FF5500] via-[#F47E10] to-[#E64A00] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-[0_15px_40px_rgba(255,85,0,0.35)] relative overflow-hidden group"
          >
            {/* White Hand-drawn Ray Doodles */}
            <SunburstRays className="absolute top-2 right-1/3 opacity-80" />
            <div className="absolute bottom-3 left-1/3 opacity-60">
              <SunburstRays className="w-8 h-8 rotate-45" />
            </div>

            {/* Content Left */}
            <div className="relative z-10 max-w-[280px] sm:max-w-[320px]">
              <h3 className="font-['Montserrat',sans-serif] font-black uppercase text-2xl sm:text-3xl lg:text-4xl text-white leading-tight tracking-tight drop-shadow-sm">
                WEEKEND CRUNCH FEST
              </h3>
              <p className="text-white/95 text-xs sm:text-sm font-semibold mt-2 drop-shadow-sm">
                Up to 25% OFF on selected items
              </p>

              <button
                onClick={() => {
                  sound.playChime();
                  handleAddDish({
                    id: 'weekend-crunch-fest',
                    name: 'Weekend Crunch Platter (25% OFF)',
                    price: 16.99,
                    image: '/images/crunch/weekend_crunch_fest.jpg',
                  });
                }}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#FF5500] hover:bg-[#FFA000] text-black font-sans font-black text-xs sm:text-sm tracking-wide shadow-lg transition-transform transform hover:scale-105 active:scale-95 cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Order Now</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
              </button>
            </div>

            {/* Right Food Platter Photo */}
            <div className="absolute right-0 top-0 bottom-0 w-44 sm:w-56 lg:w-64 overflow-hidden pointer-events-none">
              <img
                src="/images/crunch/weekend_crunch_fest.jpg"
                alt="Weekend Crunch Fest Platter"
                className="w-full h-full object-cover object-left group-hover:scale-106 transition-transform duration-700"
              />
              <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#FF5500] to-transparent" />
            </div>
          </motion.div>

        </div>


        {/* =====================================================================
            ROW 4: LIVE ORDER TRACKER & CRUNCH REWARDS (INTERACTIVE DOCK)
        ===================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          
          {/* Card 1: Live Order Tracker */}
          <div className="bg-[#120F0D] border border-white/[0.08] rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.7)] relative">
            {/* Scooter Doodle */}
            <div className="absolute top-4 right-5 opacity-90">
              <ScooterDoodle className="w-10 h-8 text-[#FF5500]" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-base sm:text-lg font-bold text-white tracking-tight">
                  Live Order Tracker
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#FF5500] font-script italic mt-0.5">
                Your order is on the way!
              </p>

              {/* 4-Step Interactive Timeline */}
              <div className="mt-5 grid grid-cols-4 gap-2 text-center relative">
                {/* Connecting Line */}
                <div className="absolute top-3 inset-x-6 h-0.5 bg-white/10 -z-0" />
                <div
                  className="absolute top-3 left-6 h-0.5 bg-[#FF5500] -z-0 transition-all duration-500"
                  style={{ width: `${(activeStep / 3) * 75}%` }}
                />

                {/* Step 1: Confirmed */}
                <button
                  onClick={() => handleStepClick(0)}
                  className="flex flex-col items-center gap-1.5 focus:outline-none z-10 cursor-pointer"
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    activeStep >= 0 ? 'bg-[#FF5500] text-black shadow-[0_0_8px_rgba(163,230,53,0.5)]' : 'bg-stone-800 text-stone-500'
                  }`}>
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                  <span className={`text-[10px] sm:text-xs font-semibold ${
                    activeStep === 0 ? 'text-white' : 'text-stone-400'
                  }`}>
                    Confirmed
                  </span>
                </button>

                {/* Step 2: Preparing */}
                <button
                  onClick={() => handleStepClick(1)}
                  className="flex flex-col items-center gap-1.5 focus:outline-none z-10 cursor-pointer"
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    activeStep >= 1 ? 'bg-[#FF5500] text-white shadow-[0_0_10px_rgba(255,85,0,0.6)] animate-pulse' : 'bg-stone-800 text-stone-500'
                  }`}>
                    <ChefHat className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span className={`text-[10px] sm:text-xs font-semibold ${
                    activeStep === 1 ? 'text-[#FF5500] font-bold' : 'text-stone-400'
                  }`}>
                    Preparing
                  </span>
                </button>

                {/* Step 3: On the way */}
                <button
                  onClick={() => handleStepClick(2)}
                  className="flex flex-col items-center gap-1.5 focus:outline-none z-10 cursor-pointer"
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    activeStep >= 2 ? 'bg-[#FF5500] text-white shadow-[0_0_10px_rgba(255,85,0,0.6)]' : 'bg-stone-800 text-stone-500'
                  }`}>
                    <Car className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span className={`text-[10px] sm:text-xs font-semibold ${
                    activeStep === 2 ? 'text-[#FF5500] font-bold' : 'text-stone-400'
                  }`}>
                    On the way
                  </span>
                </button>

                {/* Step 4: Delivered */}
                <button
                  onClick={() => handleStepClick(3)}
                  className="flex flex-col items-center gap-1.5 focus:outline-none z-10 cursor-pointer"
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    activeStep >= 3 ? 'bg-[#FF5500] text-black shadow-[0_0_10px_rgba(163,230,53,0.5)]' : 'bg-stone-800 text-stone-500'
                  }`}>
                    <Home className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span className={`text-[10px] sm:text-xs font-semibold ${
                    activeStep === 3 ? 'text-white font-bold' : 'text-stone-400'
                  }`}>
                    Delivered
                  </span>
                </button>
              </div>
            </div>

            {/* Bottom: ETA & Action Button */}
            <div className="flex items-center justify-between mt-6 pt-3 border-t border-white/[0.06]">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-stone-400">ETA:</span>
                <span className="text-[#FF5500] font-black text-xs sm:text-sm">
                  18–22 min
                </span>
              </div>

              <button
                onClick={handleTrackOrder}
                className="px-4 py-1.5 rounded-full border border-white/20 hover:border-[#FF5500] text-white/90 hover:text-white text-xs font-semibold transition-all hover:bg-white/[0.04] cursor-pointer"
              >
                Track Order
              </button>
            </div>
          </div>


          {/* Card 2: Crunch Rewards */}
          <div className="bg-[#120F0D] border border-white/[0.08] rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.7)] relative">
            {/* Star Doodle */}
            <div className="absolute top-4 right-5 opacity-90">
              <StarBurstDoodle className="w-8 h-8 text-[#FF5500]" />
            </div>

            <div>
              <h3 className="font-serif text-base sm:text-lg font-bold text-white tracking-tight">
                Crunch Rewards
              </h3>
              <p className="text-xs sm:text-sm text-[#FF5500] font-script italic mt-0.5">
                Earn points. Get delicious!
              </p>

              {/* Points & Next Reward Row */}
              <div className="mt-5 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-stone-400 block font-medium">Your Points</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[#FF5500] font-sans font-black text-xl sm:text-2xl">
                      {points.toLocaleString()}
                    </span>
                    <Coins className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-stone-400 block font-medium">Next Reward</span>
                  <div className="flex items-center gap-1.5 mt-0.5 justify-end">
                    <span className="text-white font-sans font-bold text-sm sm:text-base">
                      2,000 pts
                    </span>
                    <Gift className="w-4 h-4 text-[#FF5500]" />
                  </div>
                </div>
              </div>

              {/* Progress Bar (Filled toward 2,000 pts) */}
              <div className="mt-3 w-full h-2 rounded-full bg-stone-800 overflow-hidden relative">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF5500] to-[#FFA000] transition-all duration-700"
                  style={{ width: `${(points / 2000) * 100}%` }}
                />
              </div>
            </div>

            {/* Bottom: View Rewards Action */}
            <div className="flex items-center justify-end mt-6 pt-3 border-t border-white/[0.06]">
              <button
                onClick={handleViewRewards}
                className="px-4 py-1.5 rounded-full border border-white/20 hover:border-[#FF5500] text-white/90 hover:text-[#FF5500] text-xs font-semibold transition-all hover:bg-white/[0.04] cursor-pointer"
              >
                View Rewards
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Floating Micro-Toast for tracker / rewards feedback */}
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#161311] border border-[#FF5500]/50 text-white px-5 py-2.5 rounded-full shadow-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 backdrop-blur-xl"
        >
          <span className="w-2 h-2 rounded-full bg-[#FF5500]" />
          <span>{toastMessage}</span>
        </motion.div>
      )}

    </section>
  );
}
