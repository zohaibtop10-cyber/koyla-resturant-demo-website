import React, { useState } from 'react';
import { Home, Tag, User } from 'lucide-react';
import { sound } from '../utils/audio';

// Custom Dish Cloche Icon matching the reference image Menu button
function ClocheIcon({ className = "w-5 h-5", strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="4" r="1.5" />
      <path d="M4 18h16" />
      <path d="M4 18a8 8 0 0 1 16 0" />
      <path d="M12 2v1" />
    </svg>
  );
}

// Custom Shopping Bag Icon with handles
function ShoppingBagIcon({ className = "w-6 h-6", strokeWidth = 2.4 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 8h12l1.5 13H4.5L6 8z" />
      <path d="M9 10V6a3 3 0 0 1 6 0v4" />
    </svg>
  );
}

export default function BottomMobileNav({ cartCount, onOpenCart, onOpenReserve }) {
  const [activeTab, setActiveTab] = useState('Home');

  return (
    <aside
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#070504]/98 backdrop-blur-2xl border-t border-white/[0.08] py-2 px-6 flex items-center justify-between sm:hidden shadow-[0_-12px_32px_rgba(0,0,0,0.95)]"
    >
      {/* 1. Home */}
      <button
        onClick={() => {
          sound.playPop();
          setActiveTab('Home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`flex flex-col items-center gap-1 transition-all ${
          activeTab === 'Home' ? 'text-[#FF5500]' : 'text-stone-400 hover:text-white'
        }`}
      >
        <Home size={20} className={activeTab === 'Home' ? 'stroke-[2.5]' : 'stroke-[2]'} />
        <span className="text-[10px] font-bold">Home</span>
      </button>

      {/* 2. Menu */}
      <button
        onClick={() => {
          sound.playPop();
          setActiveTab('Menu');
          const el = document.getElementById('menu') || document.getElementById('crunch-menu');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        className={`flex flex-col items-center gap-1 transition-all ${
          activeTab === 'Menu' ? 'text-[#FF5500]' : 'text-stone-400 hover:text-white'
        }`}
      >
        <ClocheIcon className="w-5 h-5" strokeWidth={activeTab === 'Menu' ? 2.5 : 2} />
        <span className="text-[10px] font-bold">Menu</span>
      </button>

      {/* 3. Elevated Center Order Button with Shopping Bag */}
      <div className="-mt-7 flex flex-col items-center">
        <button
          onClick={() => {
            sound.playChime();
            onOpenCart();
          }}
          className="relative w-13 h-13 rounded-full bg-gradient-to-tr from-[#FF5500] via-[#F8B12C] to-[#E64A00] text-white flex items-center justify-center shadow-xl shadow-[#FF5500]/40 border-4 border-[#070504] transform active:scale-95 hover:scale-105 transition-all cursor-pointer"
          aria-label="Open Cart Order"
        >
          <ShoppingBagIcon className="w-6 h-6 stroke-[2.4]" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-black text-[#F8B12C] text-[10px] font-black border border-white/20 flex items-center justify-center shadow">
              {cartCount}
            </span>
          )}
        </button>
        <span className="text-[10px] font-bold text-[#FF5500] block text-center mt-0.5">
          Order
        </span>
      </div>

      {/* 4. Deals */}
      <button
        onClick={() => {
          sound.playPop();
          setActiveTab('Deals');
          const el = document.getElementById('crunch-deals') || document.getElementById('offers') || document.getElementById('special-offer');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        className={`flex flex-col items-center gap-1 transition-all ${
          activeTab === 'Deals' ? 'text-[#FF5500]' : 'text-stone-400 hover:text-white'
        }`}
      >
        <Tag size={20} className={activeTab === 'Deals' ? 'stroke-[2.5]' : 'stroke-[2]'} />
        <span className="text-[10px] font-bold">Deals</span>
      </button>

      {/* 5. Profile */}
      <button
        onClick={() => {
          sound.playPop();
          setActiveTab('Profile');
          if (onOpenReserve) onOpenReserve();
        }}
        className={`flex flex-col items-center gap-1 transition-all ${
          activeTab === 'Profile' ? 'text-[#FF5500]' : 'text-stone-400 hover:text-white'
        }`}
      >
        <User size={20} className={activeTab === 'Profile' ? 'stroke-[2.5]' : 'stroke-[2]'} />
        <span className="text-[10px] font-bold">Profile</span>
      </button>
    </aside>
  );
}
