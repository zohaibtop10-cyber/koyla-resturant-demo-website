import React, { useState } from 'react';
import { Crown, User, ShoppingBag, Menu, X, ArrowRight } from 'lucide-react';
import { sound } from '../../utils/audio';

// Subtle low-opacity line-art food doodle SVGs for the top ribbon
function RibbonFoodDoodleLeft() {
  return (
    <svg width="70" height="26" viewBox="0 0 100 36" fill="none" stroke="#EBA038" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="opacity-20 pointer-events-none">
      {/* Pizza Slice */}
      <path d="M5 28 L25 5 L35 28 Z" />
      <circle cx="20" cy="18" r="2.5" fill="#EBA038" />
      {/* Fork & Knife */}
      <path d="M50 8 V28 M46 8 H54 M65 8 V28 M60 8 C60 16, 68 16, 68 8" />
    </svg>
  );
}

function RibbonFoodDoodleRight() {
  return (
    <svg width="70" height="26" viewBox="0 0 100 36" fill="none" stroke="#EBA038" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="opacity-20 pointer-events-none">
      {/* Wine Glass */}
      <path d="M20 6 H36 L32 20 C32 24, 24 24, 24 20 Z M28 22 V30 M22 30 H34" />
      {/* Chef Cloche */}
      <path d="M60 28 H86 M60 28 C60 16, 86 16, 86 28 M73 14 V10" />
      <circle cx="73" cy="9" r="1.5" fill="#EBA038" />
    </svg>
  );
}

export default function LumiereNavbar({
  cartCount = 0,
  onOpenCart,
  onOpenReserve,
  activeSection = 'home',
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('HOME');

  const navLinks = [
    { name: 'HOME', href: '#home' },
    { name: 'MENU', href: '#crunch-menu' },
    { name: 'SPECIALS', href: '#special-menu' },
    { name: 'ABOUT', href: '#lumiere-editorial' },
    { name: 'GALLERY', href: '#lumiere-editorial' },
    { name: 'REVIEWS', href: '#lumiere-editorial' },
    { name: 'CONTACT', href: '#reserve-banner' },
  ];

  const handleNavClick = (link) => {
    sound.playPop();
    setActiveNav(link.name);
    setMobileOpen(false);
    const target = document.querySelector(link.href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full select-none">
      
      {/* =========================================================================
          LAYER 1: TOP ANNOUNCEMENT RIBBON (TopAnnouncementBar)
      ========================================================================= */}
      <div className="bg-[#0B0908] border-b border-white/10 py-2 px-4 relative overflow-hidden text-center text-xs tracking-wide">
        {/* Subtle low-opacity dark gold/tan line-art food doodle SVGs */}
        <div className="absolute left-2 top-1/2 -translate-y-1/2 hidden sm:block">
          <RibbonFoodDoodleLeft />
        </div>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:block">
          <RibbonFoodDoodleRight />
        </div>

        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-3 font-bold uppercase">
          <div className="flex items-center gap-1.5 text-xs sm:text-[13px]">
            <span className="text-white">FOR EXQUISITE DINING &amp; OFFERS,</span>
            <span className="text-[#EBA038] font-extrabold">CONTACT US NOW!</span>
          </div>

          <button
            onClick={() => {
              sound.playChime();
              if (onOpenReserve) onOpenReserve();
            }}
            className="bg-[#EBA038] hover:bg-[#f5b04d] text-[#111] font-extrabold text-[11px] px-3.5 py-1 rounded inline-flex items-center gap-1 transition shadow-sm cursor-pointer"
          >
            <span>CONTACT US NOW</span>
            <ArrowRight className="w-3 h-3 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          LAYER 2: STICKY LUXURY NAVIGATION BAR (Navbar)
      ========================================================================= */}
      <nav className="bg-[#080707]/95 backdrop-blur-md border-b border-white/5 transition-colors">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
          
          {/* Left: Stacked Luxury Brand Lockup */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex flex-col items-center group cursor-pointer"
          >
            {/* Small centered gold crown icon */}
            <Crown className="w-4 h-4 text-[#EBA038] fill-[#EBA038]/20 -mb-0.5 drop-shadow-[0_0_6px_rgba(235,160,56,0.5)]" />
            
            {/* Brand Wordmark in Cinzel / Serif */}
            <span className="font-['Cinzel',serif] font-bold tracking-[0.16em] text-2xl text-[#EBA038] leading-none drop-shadow-sm group-hover:text-[#f5b04d] transition-colors">
              LUMIÈRE
            </span>

            {/* Micro subtitle line 1: THE ART OF TASTE */}
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="h-[1px] w-3.5 bg-[#EBA038]/50" />
              <span className="text-[8px] uppercase tracking-[0.25em] text-[#EBA038]/90 font-medium">
                THE ART OF TASTE
              </span>
              <span className="h-[1px] w-3.5 bg-[#EBA038]/50" />
            </div>

            {/* Micro subtitle line 2: LOVE AT FIRST BITE in Crimson */}
            <span className="text-[7px] tracking-[0.3em] text-[#C81E25] font-black uppercase mt-0.5">
              LOVE AT FIRST BITE
            </span>
          </a>

          {/* Center: Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-7">
            {navLinks.map((link) => {
              const isActive = activeNav === link.name;
              return (
                <button
                  key={link.name}
                  onClick={() => handleNavClick(link)}
                  className={`text-xs font-bold tracking-widest transition-all relative py-1 cursor-pointer focus:outline-none ${
                    isActive
                      ? 'text-[#EBA038] drop-shadow-[0_0_8px_rgba(235,160,56,0.6)]'
                      : 'text-neutral-300 hover:text-[#EBA038]'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#EBA038] to-transparent shadow-sm" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: User Profile, Shopping Bag & Book a Table CTA */}
          <div className="flex items-center space-x-3.5">
            {/* User Profile */}
            <button
              onClick={() => {
                sound.playPop();
                if (onOpenReserve) onOpenReserve();
              }}
              title="My Account"
              className="p-2 text-neutral-300 hover:text-[#EBA038] rounded-full hover:bg-white/5 transition cursor-pointer"
            >
              <User className="w-5 h-5 stroke-[2]" />
            </button>

            {/* Shopping Bag Button with Live Cart Counter */}
            <button
              onClick={() => {
                sound.playChime();
                if (onOpenCart) onOpenCart();
              }}
              title="View Cart"
              className="relative p-2 text-neutral-300 hover:text-[#EBA038] rounded-full hover:bg-white/5 transition cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5 stroke-[2]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#C81E25] text-white text-[10px] font-bold rounded-full flex items-center justify-center border border-black shadow">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Book a Table Pill CTA in Signature Crimson */}
            <button
              onClick={() => {
                sound.playChime();
                if (onOpenReserve) onOpenReserve();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#C81E25] hover:bg-[#DC2626] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg shadow-red-900/40 hover:shadow-red-700/60 transition-all cursor-pointer transform hover:scale-105 active:scale-95"
            >
              <span>Book a Table</span>
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-neutral-300 hover:text-white rounded-lg focus:outline-none cursor-pointer"
              aria-label="Toggle Navigation"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#0A0A0A] border-b border-white/10 px-6 py-5 space-y-4 animate-in slide-in-from-top-4 duration-200">
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => handleNavClick(link)}
                  className="text-left text-sm font-bold tracking-wider text-neutral-200 hover:text-[#EBA038] py-1 border-b border-white/5"
                >
                  {link.name}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  if (onOpenReserve) onOpenReserve();
                }}
                className="w-full py-3 bg-[#C81E25] hover:bg-[#DC2626] text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-red-900/50"
              >
                Book a Table
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
