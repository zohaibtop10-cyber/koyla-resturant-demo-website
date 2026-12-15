import React from 'react';
import { X, Plus, Minus, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { sound } from '../utils/audio';

export default function CartDrawer({ isOpen, onClose, cart, updateQuantity, removeItem, onCheckout }) {
  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const delivery = subtotal > 0 ? (subtotal > 800 ? 0 : 50) : 0;
  const total = subtotal + delivery;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity"
        onClick={() => {
          sound.playPop();
          onClose();
        }}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-[#0f0f15] border-l border-orange-500/30 text-white h-full flex flex-col shadow-2xl z-10 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#14141c]">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-500/15 text-orange-400 rounded-xl">
              <ShoppingBag size={20} />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-white">Your Order</h3>
              <p className="text-xs text-gray-400">{cart.length} item{cart.length !== 1 ? 's' : ''} in cart</p>
            </div>
          </div>
          <button 
            onClick={() => {
              sound.playPop();
              onClose();
            }}
            className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-500">
              <ShoppingBag size={52} className="stroke-[1.25] mb-3 text-gray-600" />
              <p className="text-gray-300 font-medium">Your cart is empty</p>
              <p className="text-xs text-gray-500 mt-1">Select items from the menu to start your feast</p>
            </div>
          ) : (
            cart.map((item) => (
              <div 
                key={item.id} 
                className="flex items-center gap-4 bg-[#181822] p-3.5 rounded-2xl border border-white/5 hover:border-orange-500/30 transition-all shadow-md"
              >
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-white/10"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">{item.name}</h4>
                  <p className="text-xs text-orange-400 font-extrabold mt-0.5">${item.price}</p>
                  
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center bg-black/50 rounded-lg border border-white/10">
                      <button 
                        onClick={() => {
                          sound.playPop();
                          updateQuantity(item.id, -1);
                        }}
                        className="px-2.5 py-1 text-gray-400 hover:text-white"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-2 text-xs font-bold text-white font-mono">{item.quantity}</span>
                      <button 
                        onClick={() => {
                          sound.playPop();
                          updateQuantity(item.id, 1);
                        }}
                        className="px-2.5 py-1 text-gray-400 hover:text-white"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => {
                        sound.playPop();
                        removeItem(item.id);
                      }}
                      className="text-gray-500 hover:text-red-400 text-xs p-1 ml-auto"
                      title="Remove"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                
                <div className="text-right">
                  <span className="text-sm font-black text-white font-mono">${item.price * item.quantity}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout */}
        {cart.length > 0 && (
          <div className="p-5 bg-[#14141c] border-t border-white/10 space-y-3">
            <div className="flex justify-between text-xs text-gray-400">
              <span>Subtotal</span>
              <span className="text-white font-medium font-mono">${subtotal}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-400">
              <span>Delivery Fee</span>
              <span className="text-white font-medium font-mono">
                {delivery === 0 ? <span className="text-emerald-400 font-bold">FREE</span> : `$${delivery}`}
              </span>
            </div>
            
            <div className="border-t border-white/10 pt-3 flex justify-between text-base font-bold text-white">
              <span>Total</span>
              <span className="text-orange-400 font-serif text-xl font-bold">${total}</span>
            </div>

            <button
              onClick={() => {
                sound.playChime();
                onCheckout();
              }}
              className="w-full py-4 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 hover:from-orange-400 hover:to-amber-400 text-black font-black uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-xl shadow-orange-600/30 transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer text-xs"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={16} className="stroke-[2.5]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
