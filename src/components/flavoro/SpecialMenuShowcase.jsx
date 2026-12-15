import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Play, ArrowRight, Phone, MapPin, Sparkles } from 'lucide-react';
import { sound } from '../../utils/audio';

export default function SpecialMenuShowcase({ onAddToCart, onOpenStory, onOpenBooking, onNavigateMenu, cms }) {
  // 0: Ember (Left), 1: Burger City (Center Default), 2: Food Menu (Right)
  const [activeIndex, setActiveIndex] = useState(1);
  const smCfg = cms?.homeSections?.specialMenu || {};
  const accent = smCfg.accentColor || cms?.themeColor || '#FF5500';

  const rotate = (direction) => {
    sound.playPop();
    setActiveIndex((prev) => (prev + direction + 3) % 3);
  };

  const handleCardClick = (index) => {
    if (index !== activeIndex) {
      sound.playPop();
      setActiveIndex(index);
    }
  };

  // 3D positioning styles relative to the active card
  const getCardStyle = (cardIndex) => {
    let diff = (cardIndex - activeIndex) % 3;
    if (diff === 2) diff = -1;
    if (diff === -2) diff = 1;

    if (diff === 0) {
      // Center Active Spotlight Card
      return {
        zIndex: 20,
        transform: 'perspective(1400px) rotateY(0deg) scale(1)',
        opacity: 1,
        borderColor: '#FF5500',
        boxShadow: '0 25px 70px rgba(0, 0, 0, 0.9), 0 0 35px rgba(255, 85, 0, 0.3)',
      };
    } else if (diff === -1) {
      // Left Adjacent Card: tilted inward toward center
      return {
        zIndex: 10,
        transform: 'perspective(1400px) rotateY(14deg) scale(0.86)',
        opacity: 0.88,
        borderColor: 'rgba(255, 255, 255, 0.18)',
        boxShadow: '0 15px 40px rgba(0, 0, 0, 0.75)',
      };
    } else {
      // Right Adjacent Card: tilted inward toward center
      return {
        zIndex: 10,
        transform: 'perspective(1400px) rotateY(-14deg) scale(0.86)',
        opacity: 0.88,
        borderColor: 'rgba(255, 255, 255, 0.18)',
        boxShadow: '0 15px 40px rgba(0, 0, 0, 0.75)',
      };
    }
  };

  const getCardMargin = (cardIndex) => {
    let diff = (cardIndex - activeIndex) % 3;
    if (diff === 2) diff = -1;
    if (diff === -2) diff = 1;

    if (diff === -1) return 'lg:-mr-6';
    if (diff === 1) return 'lg:-ml-6';
    return '';
  };

  return (
    <section
      id="special-menu"
      className="min-h-[840px] py-20 px-4 relative overflow-hidden bg-[#070504] select-none border-t border-white/[0.06]"
    >
      {/* Heavily Blurred Luxury Restaurant Interior with Amber Bokeh */}
      <div
        className="absolute inset-0 bg-cover bg-center pointer-events-none filter blur-[4px] brightness-[0.32] scale-105"
        style={{
          backgroundImage: `url('${smCfg.bgImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80'}')`,
        }}
      />

      {/* Dark Radial Vignette Overlay in Theme */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.3) 0%, rgba(7,5,4,0.9) 65%, #070504 100%)',
        }}
      />

      {/* Ambient Flame Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[radial-gradient(circle,rgba(255,85,0,0.12)_0%,transparent_70%)] pointer-events-none" />

      {/* Floating Accent: Sharp, crisp floating green basil leaf tilted near top-left */}
      <div className="absolute top-12 left-8 md:left-24 z-20 pointer-events-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">
        <svg
          width="44"
          height="44"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="rotate-[-22deg] hover:rotate-[-10deg] transition-transform duration-700"
        >
          <path
            d="M32 4C20 4 6 18 6 36C6 48 16 58 28 58C46 58 60 44 60 32C60 20 44 4 32 4Z"
            fill="url(#basil_grad)"
          />
          <path
            d="M20 50C24 40 32 26 44 14"
            stroke="#A3E635"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M26 38C30 36 38 36 44 38"
            stroke="#A3E635"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="basil_grad" x1="6" y1="4" x2="60" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#65A30D" />
              <stop offset="0.6" stopColor="#4D7C0F" />
              <stop offset="1" stopColor="#1E3A0F" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="max-w-6xl mx-auto relative z-10">

        {/* =========================================================================
            CENTERED SECTION HEADER
        ========================================================================= */}
        <div className="text-center space-y-1.5 max-w-xl mx-auto">
          {/* Row 1: Gold cursive script flanked by thin horizontal lines */}
          <div className="flex items-center justify-center gap-3">
            <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#FF5500]" />
            <span style={{ color: accent }} className="font-serif italic text-2xl md:text-3xl tracking-wider drop-shadow">
              {smCfg.heading || 'Our Special Menu'}
            </span>
            <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#FF5500]" />
          </div>

          {/* Row 2: Large bold crisp white serif heading */}
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight">
            {smCfg.headline || 'Taste the Best'}
          </h2>

          {/* Row 3: Subtitle */}
          <p className="text-xs md:text-sm text-white/70 max-w-md mx-auto font-light leading-relaxed">
            {smCfg.subtitle || 'Fresh ingredients. Authentic flavors. Unforgettable taste.'}
          </p>
        </div>

        {/* =========================================================================
            3D PERSPECTIVE CAROUSEL STAGE & CONTROLS
        ========================================================================= */}
        <div className="relative max-w-6xl mx-auto flex items-center justify-center mt-8 min-h-[620px]">

          {/* Left Circular Outlined Arrow Button */}
          <button
            onClick={() => rotate(-1)}
            aria-label="Previous Menu Card"
            className="absolute left-1 sm:left-2 md:-left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-[#FF5500]/60 text-[#FF5500] flex items-center justify-center bg-black/60 hover:bg-[#FF5500] hover:text-black transition-all shadow-xl cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* Right Circular Outlined Arrow Button */}
          <button
            onClick={() => rotate(1)}
            aria-label="Next Menu Card"
            className="absolute right-1 sm:right-2 md:-right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-[#FF5500]/60 text-[#FF5500] flex items-center justify-center bg-black/60 hover:bg-[#FF5500] hover:text-black transition-all shadow-xl cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* 3D Cards Track */}
          <div className="flex items-center justify-center w-full py-4 overflow-visible">

            {/* ---------------------------------------------------------------------
                CARD 1: "EMBER" FINE DINING CARD
            --------------------------------------------------------------------- */}
            <div
              onClick={() => handleCardClick(0)}
              style={getCardStyle(0)}
              className={`w-[320px] sm:w-[350px] md:w-[370px] h-[580px] rounded-2xl flex flex-col justify-between overflow-hidden bg-[#0C0908] border transition-all duration-500 ease-out cursor-pointer shrink-0 ${getCardMargin(0)}`}
            >
              {/* Top Mini Header */}
              <div className="flex items-center justify-between px-3.5 pt-3 pb-2 border-b border-white/10">
                <span className="font-serif tracking-wider text-[11px] font-bold text-white">
                  EMBER
                </span>

                <div className="flex items-center gap-2 text-[7px] text-white/70 font-medium tracking-wide">
                  <span>Home</span>
                  <span>Menu</span>
                  <span>About</span>
                  <span>Gallery</span>
                  <span>Reservation</span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    sound.playPop();
                    if (onOpenBooking) onOpenBooking();
                  }}
                  className="bg-[#FF5500] hover:bg-[#FFA000] text-black text-[7px] font-bold px-2.5 py-1 rounded-full transition cursor-pointer shadow"
                >
                  Book a Table
                </button>
              </div>

              {/* Hero Split Area */}
              <div className="relative flex-1 flex flex-col justify-between p-3.5 overflow-hidden">
                {/* Background Seared Steak & Amber Wine Glass Photo */}
                <div className="absolute right-0 top-0 bottom-0 w-[55%] pointer-events-none overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80"
                    alt="Ember Signature Steak & Wine"
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Left Edge Smooth Vignette Fade into #0C0908 */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0C0908] via-[#0C0908]/80 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C0908] via-transparent to-transparent" />
                </div>

                {/* Left Text Stack */}
                <div className="relative z-10 max-w-[62%] space-y-1.5 pt-1">
                  <span className="text-[6px] tracking-[0.2em] uppercase text-[#FF5500] font-bold block">
                    A MODERN DINING EXPERIENCE
                  </span>

                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-white leading-[1.08] tracking-tight">
                    Good<br />
                    Food<br />
                    Brings<br />
                    People<br />
                    Together
                  </h3>

                  <p className="text-[7px] text-white/75 leading-tight line-clamp-3 pt-0.5">
                    Discover a unique blend of flavors, atmosphere and unforgettable moments at Ember.
                  </p>

                  <div className="pt-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playPop();
                        if (onNavigateMenu) onNavigateMenu();
                      }}
                      className="bg-[#FF5500] hover:bg-[#FFA000] text-black text-[7px] font-bold px-3 py-1 rounded-full inline-flex items-center gap-1 transition shadow-sm cursor-pointer"
                    >
                      <span>View Our Menu</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>

                {/* Middle 3-Tile Bento Row */}
                <div className="relative z-10 grid grid-cols-3 gap-1.5 mt-3 pt-2">
                  {/* Tile 1: Candlelit Dining Hall Photo */}
                  <div className="h-16 rounded-lg overflow-hidden border border-white/10 shadow">
                    <img
                      src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=300&q=80"
                      alt="Candlelit Dining"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Tile 2: Dark Matte Card with Stacked Text */}
                  <div className="h-16 rounded-lg bg-[#181310] border border-white/10 p-1.5 flex flex-col justify-center">
                    <p className="text-[6.5px] text-white/50 font-medium">More Than a Meal</p>
                    <p className="font-serif text-[9.5px] font-bold text-[#FF5500] leading-tight mt-0.5">
                      A Story
                    </p>
                  </div>

                  {/* Tile 3: Close-up Dish with Play Icon Overlay */}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      sound.playChime();
                      if (onOpenStory) onOpenStory();
                    }}
                    className="h-16 rounded-lg overflow-hidden relative border border-white/10 flex items-center justify-center group/play cursor-pointer"
                  >
                    <img
                      src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80"
                      alt="Dish Story Video"
                      className="w-full h-full object-cover group-hover/play:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-[#FF5500] text-black flex items-center justify-center shadow">
                        <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                      </div>
                      <span className="text-[5.5px] tracking-wider text-white font-bold mt-1 drop-shadow">
                        WATCH OUR STORY
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom 3-Column Feature Strip */}
                <div className="relative z-10 grid grid-cols-3 gap-1 px-1 py-2 border-t border-white/10 mt-2 text-center">
                  <div>
                    <span className="text-[8px] text-[#FF5500] font-bold block">01</span>
                    <span className="text-[7.5px] text-white/80 font-medium leading-none">Exceptional Cuisine</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-[#FF5500] font-bold block">02</span>
                    <span className="text-[7.5px] text-white/80 font-medium leading-none">Elegant Atmosphere</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-[#FF5500] font-bold block">03</span>
                    <span className="text-[7.5px] text-white/80 font-medium leading-none">Memorable Experiences</span>
                  </div>
                </div>

              </div>
            </div>

            {/* ---------------------------------------------------------------------
                CARD 2: "BURGER City" THEMED CHALKBOARD (Center Default Active Spotlight)
            --------------------------------------------------------------------- */}
            <div
              onClick={() => handleCardClick(1)}
              style={getCardStyle(1)}
              className={`w-[340px] sm:w-[370px] md:w-[400px] h-[580px] rounded-2xl flex flex-col justify-between overflow-hidden relative transition-all duration-500 ease-out cursor-pointer shrink-0 ${getCardMargin(1)}`}
            >
              {/* Rich Deep Dark Obsidian-Hearth Radial Gradient Background (Themed) */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at 40% 30%, #20140D 0%, #130B07 55%, #080504 100%)',
                }}
              />

              {/* Organic Chalkboard / Dark Stone Texture Overlay */}
              <div
                className="absolute inset-0 opacity-25 pointer-events-none mix-blend-overlay"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(255,255,255,0.15) 1px, transparent 0)',
                  backgroundSize: '16px 16px',
                }}
              />

              {/* Absolute SVG Overlay with White Stroke Lines & Dot Anchors */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none z-0"
                viewBox="0 0 400 580"
                fill="none"
              >
                {/* 1. Curved upward arc starting above BURGER curving right into cheeseburger */}
                <path
                  d="M185 208 C215 190, 240 185, 260 195"
                  stroke="#FF5500"
                  strokeWidth="1.5"
                  strokeDasharray="2 3"
                  strokeLinecap="round"
                />
                <circle cx="185" cy="208" r="3.5" fill="#FF5500" />

                {/* 2. Straight diagonal line descending down-left from cheeseburger to wooden bowl of chips */}
                <path
                  d="M260 215 L180 340"
                  stroke="#FF5500"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* 3. Straight diagonal line descending down-right from chips into shawarma wrap */}
                <path
                  d="M180 370 L260 480"
                  stroke="#FF5500"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>

              {/* Top Bar: Logo & Book a Table Button */}
              <div className="relative z-10 flex justify-between items-start p-4 sm:p-5 pb-2">
                <div>
                  <h3 className="font-serif font-black uppercase text-white text-xl tracking-wider leading-none">
                    BURGER
                  </h3>
                  <span className="font-serif italic text-lg text-[#FFA000] tracking-wide block -mt-1 ml-3 font-normal drop-shadow">
                    City
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    sound.playPop();
                    if (onOpenBooking) onOpenBooking();
                  }}
                  className="bg-gradient-to-r from-[#FF5500] to-[#FFA000] hover:brightness-110 text-black text-xs font-bold px-4 py-1.5 rounded-full shadow-md transition cursor-pointer"
                >
                  Book a Table
                </button>
              </div>

              {/* Zig-Zag Menu Body */}
              <div className="relative z-10 flex-1 px-4 sm:px-5 flex flex-col justify-between py-1">

                {/* ROW 1: Left Text / Right Floating Cheeseburger */}
                <div className="flex items-center justify-between gap-2">
                  {/* Left Column: Category & Dotted-Leader Rows */}
                  <div className="w-[58%] space-y-1">
                    <h4 className="font-black italic uppercase text-white text-2xl tracking-tight border-b-2 border-[#FF5500]/40 inline-block pb-0.5 leading-none">
                      BURGER
                    </h4>

                    <div className="space-y-1 pt-1">
                      {[
                        { name: 'Chicken Burger', price: '$5' },
                        { name: 'Beef Burger', price: '$5' },
                        { name: 'Double Decker Burger', price: '$5' },
                      ].map((item) => (
                        <div
                          key={item.name}
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playPop();
                            onAddToCart({ id: item.name, name: item.name, priceDisplay: item.price, usd: 5 });
                          }}
                          className="flex items-end justify-between text-xs cursor-pointer group/row"
                        >
                          <span className="text-[#FFA000] font-semibold group-hover/row:text-white transition truncate">
                            {item.name}
                          </span>
                          <span className="border-b border-dotted border-white/30 flex-1 mx-1.5 mb-1" />
                          <span className="font-bold text-white shrink-0">{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Floating Gourmet Cheeseburger Cutout */}
                  <div className="w-[42%] flex items-center justify-center relative">
                    <img
                      src="/images/crunch/cutouts/burger_cutout.png"
                      alt="Gourmet Cheeseburger"
                      className="w-28 sm:w-32 h-auto object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)] hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* ROW 2: Left Floating Bowl of Chips / Right Text */}
                <div className="flex items-center justify-between gap-2">
                  {/* Left Column: Floating Rustic Bowl of Chips */}
                  <div className="w-[42%] flex items-center justify-center relative">
                    <img
                      src="https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=300&q=80"
                      alt="Crispy Chips in Bowl"
                      className="w-24 sm:w-28 h-20 sm:h-22 rounded-2xl object-cover border-2 border-[#FF5500]/30 shadow-2xl filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)] hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Right Column: Category & Dotted-Leader Rows */}
                  <div className="w-[58%] space-y-1 text-right">
                    <h4 className="font-black italic uppercase text-white text-2xl tracking-tight border-b-2 border-[#FF5500]/40 inline-block pb-0.5 leading-none">
                      CHIPS
                    </h4>

                    <div className="space-y-1 pt-1 text-left">
                      {[
                        { name: 'Chicken & Chips', price: '$5' },
                        { name: 'Turkey & Chips', price: '$5' },
                        { name: 'French Fries', price: '$5' },
                      ].map((item) => (
                        <div
                          key={item.name}
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playPop();
                            onAddToCart({ id: item.name, name: item.name, priceDisplay: item.price, usd: 5 });
                          }}
                          className="flex items-end justify-between text-xs cursor-pointer group/row"
                        >
                          <span className="text-[#FFA000] font-semibold group-hover/row:text-white transition truncate">
                            {item.name}
                          </span>
                          <span className="border-b border-dotted border-white/30 flex-1 mx-1.5 mb-1" />
                          <span className="font-bold text-white shrink-0">{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ROW 3: Left Text / Right Floating Shawarma Wrap */}
                <div className="flex items-center justify-between gap-2">
                  {/* Left Column: Category & Dotted-Leader Rows */}
                  <div className="w-[58%] space-y-1">
                    <h4 className="font-black italic uppercase text-white text-2xl tracking-tight border-b-2 border-[#FF5500]/40 inline-block pb-0.5 leading-none">
                      SHAWARMA
                    </h4>

                    <div className="space-y-1 pt-1">
                      {[
                        { name: 'Turkey Shawarma', price: '$5' },
                        { name: 'Beef Shawarma', price: '$5' },
                        { name: 'Mixed Grill Shawarma', price: '$5' },
                      ].map((item) => (
                        <div
                          key={item.name}
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playPop();
                            onAddToCart({ id: item.name, name: item.name, priceDisplay: item.price, usd: 5 });
                          }}
                          className="flex items-end justify-between text-xs cursor-pointer group/row"
                        >
                          <span className="text-[#FFA000] font-semibold group-hover/row:text-white transition truncate">
                            {item.name}
                          </span>
                          <span className="border-b border-dotted border-white/30 flex-1 mx-1.5 mb-1" />
                          <span className="font-bold text-white shrink-0">{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Floating Loaded Shawarma Wrap Cutout */}
                  <div className="w-[42%] flex items-center justify-center relative">
                    <img
                      src="https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=300&q=80"
                      alt="Loaded Shawarma Wrap"
                      className="w-24 sm:w-28 h-20 sm:h-24 rounded-2xl object-cover border-2 border-[#FF5500]/30 shadow-2xl filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)] hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

              </div>

              {/* Bottom Center Pagination Dots */}
              <div className="relative z-10 pb-3 flex justify-center items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white/35" />
                <span className="w-2 h-2 rounded-full bg-[#FF5500] shadow" />
                <span className="w-2 h-2 rounded-full bg-white/35" />
              </div>
            </div>

            {/* ---------------------------------------------------------------------
                CARD 3: "FOOD MENU" THEMED FLAME & OBSIDIAN CARD
            --------------------------------------------------------------------- */}
            <div
              onClick={() => handleCardClick(2)}
              style={getCardStyle(2)}
              className={`w-[320px] sm:w-[350px] md:w-[370px] h-[580px] rounded-2xl flex flex-col justify-between overflow-hidden bg-[#0E0B09] border transition-all duration-500 ease-out cursor-pointer shrink-0 ${getCardMargin(2)}`}
            >
              {/* Top Header Centered */}
              <div className="text-center pt-3.5 pb-2 border-b border-white/10">
                <h3 className="font-bold uppercase tracking-wider text-white text-base sm:text-lg leading-none">
                  FOOD MENU
                </h3>
                <span className="text-white/60 text-[10px] tracking-wide font-medium mt-0.5 block">
                  Delicious • Healthy
                </span>
              </div>

              {/* Menu Sections Body */}
              <div className="flex-1 px-3.5 flex flex-col justify-between py-2 space-y-2">

                {/* ROW 1: MAIN COURSE (Left List / Right Circular Burger on Theme Flame Ribbon) */}
                <div className="flex items-center justify-between gap-1 relative overflow-hidden">
                  <div className="w-[68%] space-y-1">
                    <span className="bg-[#FF5500] text-black font-extrabold uppercase text-[9.5px] px-3 py-0.5 rounded-full inline-block shadow">
                      MAIN COURSE
                    </span>
                    <div className="space-y-0.5 pt-0.5 text-[9.5px]">
                      {[
                        { name: 'Cheeseburger', price: '$5' },
                        { name: 'Cheese Sandwich', price: '$5' },
                        { name: 'Chicken Burger', price: '$5' },
                        { name: 'Spicy Chicken Platter', price: '$6' },
                        { name: 'Charcoal Sausage Dog', price: '$5' },
                      ].map((item) => (
                        <div
                          key={item.name}
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playPop();
                            onAddToCart({ id: item.name, name: item.name, priceDisplay: item.price, usd: 5 });
                          }}
                          className="flex items-end justify-between cursor-pointer hover:text-[#FF5500] transition"
                        >
                          <span className="text-white/85 truncate">{item.name}</span>
                          <span className="border-b border-dotted border-white/20 flex-1 mx-1.5 mb-0.5" />
                          <span className="font-bold text-[#FFA000] shrink-0">{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Circular Photo nestled in Half-Pill Flame Ribbon */}
                  <div className="w-[32%] flex items-center justify-end">
                    <div className="relative flex items-center justify-center">
                      {/* Flame Orange Ribbon extending to right edge */}
                      <div className="absolute right-[-14px] w-20 h-12 bg-[#FF5500] rounded-l-full -z-0" />
                      <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white/80 z-10 shadow-md">
                        <img
                          src="https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=300&q=80"
                          alt="Burger Main Course"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* ROW 2: APPETIZERS (Left Circular Photo on Theme Flame Ribbon / Right List) */}
                <div className="flex items-center justify-between gap-1 relative overflow-hidden">
                  {/* Left Circular Photo nestled in Half-Pill Flame Ribbon */}
                  <div className="w-[32%] flex items-center justify-start">
                    <div className="relative flex items-center justify-center">
                      {/* Flame Orange Ribbon extending to left edge */}
                      <div className="absolute left-[-14px] w-20 h-12 bg-[#FF5500] rounded-r-full -z-0" />
                      <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white/80 z-10 shadow-md">
                        <img
                          src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80"
                          alt="Fresh Appetizers"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="w-[68%] space-y-1 text-right">
                    <span className="bg-[#FF5500] text-black font-extrabold uppercase text-[9.5px] px-3 py-0.5 rounded-full inline-block shadow">
                      APPETIZERS
                    </span>
                    <div className="space-y-0.5 pt-0.5 text-[9.5px] text-left">
                      {[
                        { name: 'Crispy Garden Salad', price: '$4' },
                        { name: 'Botanical Cocktails', price: '$6' },
                        { name: 'Golden Chicken Tenders', price: '$5' },
                        { name: 'Toasted Panini Sandwich', price: '$4' },
                        { name: 'Seasoned Truffle Fries', price: '$5' },
                      ].map((item) => (
                        <div
                          key={item.name}
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playPop();
                            onAddToCart({ id: item.name, name: item.name, priceDisplay: item.price, usd: 5 });
                          }}
                          className="flex items-end justify-between cursor-pointer hover:text-[#FF5500] transition"
                        >
                          <span className="text-white/85 truncate">{item.name}</span>
                          <span className="border-b border-dotted border-white/20 flex-1 mx-1.5 mb-0.5" />
                          <span className="font-bold text-[#FFA000] shrink-0">{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ROW 3: BEVERAGES (Left List / Right Circular Drink on Theme Flame Ribbon) */}
                <div className="flex items-center justify-between gap-1 relative overflow-hidden">
                  <div className="w-[68%] space-y-1">
                    <span className="bg-[#FF5500] text-black font-extrabold uppercase text-[9.5px] px-3 py-0.5 rounded-full inline-block shadow">
                      BEVERAGES
                    </span>
                    <div className="space-y-0.5 pt-0.5 text-[9.5px]">
                      {[
                        { name: 'Classic Milk Shake', price: '$4' },
                        { name: 'Chilled Citrus Iced Tea', price: '$3' },
                        { name: 'Cold-Pressed Orange Juice', price: '$4' },
                        { name: 'Honey Infused Lemon Tea', price: '$3' },
                        { name: 'Artisan Roasted Coffee', price: '$4' },
                      ].map((item) => (
                        <div
                          key={item.name}
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playPop();
                            onAddToCart({ id: item.name, name: item.name, priceDisplay: item.price, usd: 4 });
                          }}
                          className="flex items-end justify-between cursor-pointer hover:text-[#FF5500] transition"
                        >
                          <span className="text-white/85 truncate">{item.name}</span>
                          <span className="border-b border-dotted border-white/20 flex-1 mx-1.5 mb-0.5" />
                          <span className="font-bold text-[#FFA000] shrink-0">{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Circular Photo nestled in Half-Pill Flame Ribbon */}
                  <div className="w-[32%] flex items-center justify-end">
                    <div className="relative flex items-center justify-center">
                      {/* Flame Orange Ribbon extending to right edge */}
                      <div className="absolute right-[-14px] w-20 h-12 bg-[#FF5500] rounded-l-full -z-0" />
                      <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white/80 z-10 shadow-md">
                        <img
                          src="https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=300&q=80"
                          alt="Colorful Beverages"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Bottom Footer Bar with Phone & Location Pills */}
              <div className="flex items-center justify-between gap-2 px-3.5 pb-3 pt-2 border-t border-white/10">
                <div className="bg-[#FF5500] text-black text-[9px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <Phone className="w-3 h-3 stroke-[2.5]" />
                  <span>+1 (555) 349-2819</span>
                </div>

                <div className="bg-[#FF5500] text-black text-[9px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <MapPin className="w-3 h-3 stroke-[2.5]" />
                  <span>Downtown Hearth</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Section Gateway to Full Menu Page */}
        <div className="pt-8 text-center">
          <button
            onClick={() => {
              sound.playPop();
              if (onNavigateMenu) onNavigateMenu();
            }}
            className="px-8 py-3.5 rounded-full bg-white/[0.06] hover:bg-[#FF5500] hover:text-black text-white font-bold text-xs uppercase tracking-wider transition-all border border-white/10 shadow-lg inline-flex items-center gap-2 cursor-pointer group"
          >
            <span>Explore Complete Special Menu Series</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
          </button>
        </div>

      </div>
    </section>
  );
}
