import React from 'react';
import { ShoppingBag } from 'lucide-react';

export default function FloatingCartButton({ cartCount, onOpenCart }) {
  if (cartCount === 0) return null;

  return (
    <button
      onClick={onOpenCart}
      className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-gradient-to-r from-tangerine-500 to-tangerine-600 text-obsidian-950 font-extrabold text-xs sm:text-sm shadow-orange-glow hover:shadow-[0_0_36px_rgba(255,138,0,0.65)] hover:scale-105 transition-all duration-300 pop-scale cursor-pointer"
      aria-label="View Shopping Cart"
    >
      <ShoppingBag className="w-5 h-5 text-obsidian-950" />
      <span>View Order</span>
      <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-obsidian-950 text-tangerine-400 text-xs font-black flex items-center justify-center">
        {cartCount}
      </span>
    </button>
  );
}
