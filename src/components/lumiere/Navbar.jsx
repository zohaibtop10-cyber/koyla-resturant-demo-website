import React, { useState } from 'react';
import { User, ShoppingBag, Menu, X, ArrowRight } from 'lucide-react';
import { lumiereData } from '../../data/restaurantData';

export default function Navbar({ cartCount, onOpenCart, onOpenReserve }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('HOME');

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0a0a0c]/95 backdrop-blur-md border-b border-amber-500/20">
      {/* Top Banner Notice */}
      <div className="bg-[#050507] border-b border-white/5 py-1.5 px-4 text-center text-xs text-gray-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="hidden sm:block w-32"></div>
          
          <div className="flex-1 flex items-center justify-center gap-2">
            <span className="font-semibold text-gray-200 tracking-wide">
              FOR EXQUISITE DINING & OFFERS, <span className="text-amber-500 font-bold">CONTACT US NOW!</span>
            </span>
          </div>

          <div className="flex items-center">
            <a
              href="tel:+923001234567"
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-[11px] px-3.5 py-1 rounded-full flex items-center gap-1 shadow-sm transition-all transform hover:scale-105"
            >
              <span>CONTACT US NOW</span>
              <ArrowRight size={11} className="stroke-[3]" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <a href="#home" className="flex flex-col items-center group cursor-pointer">
            <span className="font-serif text-2xl md:text-3xl font-extrabold tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 drop-shadow-sm group-hover:opacity-95 transition-opacity">
              LUMIÈRE
            </span>
            <div className="flex items-center gap-2 -mt-1">
              <span className="h-[1px] w-3 bg-amber-500/50"></span>
              <span className="text-[8px] md:text-[9px] uppercase tracking-[0.25em] text-amber-400/90 font-medium">
                THE ART OF TASTE
              </span>
              <span className="h-[1px] w-3 bg-amber-500/50"></span>
            </div>
            <span className="text-[7px] tracking-[0.3em] text-red-500/90 font-bold uppercase mt-0.5">
              LOVE AT FIRST BITE
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-7">
            {lumiereData.navLinks.map((link) => {
              const isActive = activeNav === link.name;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setActiveNav(link.name)}
                  className={`text-xs font-bold tracking-widest transition-all relative py-1 ${
                    isActive 
                      ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]' 
                      : 'text-gray-300 hover:text-amber-300'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-sm"></span>
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Action Icons & Reserve Button */}
          <div className="flex items-center space-x-4">
            
            {/* User Profile */}
            <button 
              onClick={() => alert("Welcome to Lumière Fine Club! Guest member active.")}
              className="p-2 text-gray-300 hover:text-amber-400 rounded-full hover:bg-white/5 transition-colors"
              title="Account"
            >
              <User size={19} />
            </button>

            {/* Cart Button with Count Badge */}
            <button 
              onClick={onOpenCart}
              className="relative p-2 text-gray-300 hover:text-amber-400 rounded-full hover:bg-white/5 transition-colors"
              title="View Cart"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border border-black shadow">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Reserve Now Button */}
            <button
              onClick={onOpenReserve}
              className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-red-800 via-red-700 to-red-600 hover:from-red-700 hover:to-red-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg shadow-md shadow-red-900/40 border border-red-500/30 transition-all transform hover:scale-105 active:scale-95"
            >
              <span>RESERVE NOW</span>
              <ArrowRight size={13} className="stroke-[2.5]" />
            </button>

            {/* Mobile Hamburger Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-gray-300 hover:text-white rounded-lg hover:bg-white/5"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0d0d12] border-b border-white/10 px-6 py-5 space-y-4 animate-in slide-in-from-top duration-200">
          <div className="flex flex-col space-y-3">
            {lumiereData.navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => {
                  setActiveNav(link.name);
                  setMobileMenuOpen(false);
                }}
                className={`text-sm font-semibold tracking-wider py-1 ${
                  activeNav === link.name ? 'text-amber-400 font-bold' : 'text-gray-300'
                }`}
              >
                {link.name}
              </a>
            ))}
          </div>
          <div className="pt-2 border-t border-white/10 flex flex-col gap-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenReserve();
              }}
              className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-2"
            >
              <span>RESERVE NOW</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
