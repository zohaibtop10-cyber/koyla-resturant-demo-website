import React, { useState } from 'react';
import { ChevronRight, Play, Sparkles } from 'lucide-react';
import { image2Data } from '../../data/restaurantData';
import { sound } from '../../utils/audio';

export default function FlavoroOfferAndCards({ onOpenReserve, onAddToCart }) {
  const [activeEmberTab, setActiveEmberTab] = useState(0);

  return (
    <div id="deals-section" className="bg-[#050507]">
      
      {/* =========================================================================
          EXACT SPECIAL OFFER 50% OFF BANNER (Image 2)
      ========================================================================= */}
      <section className="py-14 bg-[#060608] border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-[#0e0e14] rounded-3xl border border-orange-500/30 p-6 sm:p-10 overflow-hidden shadow-2xl">
            
            {/* Background elements */}
            <div className="absolute right-0 top-0 w-[450px] h-[450px] bg-orange-600/15 rounded-full blur-[100px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              
              {/* Left Promo text */}
              <div className="lg:col-span-4 space-y-4 text-left">
                <span className="font-script text-3xl text-orange-400 block drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]">
                  {image2Data.specialOffer.badge}
                </span>
                
                <h3 className="text-3xl sm:text-4xl font-serif font-black text-white leading-tight">
                  Get <span className="text-orange-400 underline decoration-amber-500 decoration-wavy decoration-1">50% off</span> on Your Favourite Food!
                </h3>
                
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {image2Data.specialOffer.subtitle}
                </p>
                
                <div className="pt-2">
                  <button
                    onClick={() => {
                      sound.playChime();
                      alert("50% discount coupon applied! Half price on your order.");
                    }}
                    className="px-7 py-3 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 hover:from-orange-400 hover:to-amber-400 text-black font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-orange-500/30 transition-all transform hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2"
                  >
                    <span>{image2Data.specialOffer.cta}</span>
                  </button>
                </div>
              </div>

              {/* Center Food Platter Visual from Image 2 */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full max-w-md h-52 sm:h-64 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/10 group">
                  <img
                    src={image2Data.specialOffer.image}
                    alt="Special Feast Platter"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>

              {/* Right Golden Brush Badge from Image 2 */}
              <div className="lg:col-span-3 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-orange-500/15 to-transparent rounded-2xl border border-orange-500/40 shadow-inner">
                <div className="font-script text-4xl text-amber-300 transform -rotate-6 font-bold leading-none drop-shadow">
                  Fresh
                </div>
                <div className="font-serif text-3xl font-black text-orange-400 uppercase tracking-widest mt-1">
                  Tasty
                </div>
                <div className="font-script text-3xl text-amber-300 transform rotate-3 font-semibold drop-shadow">
                  Healthy
                </div>
                
                <div className="mt-4">
                  <button 
                    onClick={() => {
                      sound.playPop();
                      alert("100% farm-to-table certified ingredients guaranteed!");
                    }}
                    className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-black flex items-center justify-center hover:scale-110 active:scale-95 transition-transform mx-auto shadow-lg cursor-pointer"
                  >
                    <ChevronRight size={22} className="stroke-[2.5]" />
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          EXACT 3 DIGITAL MENU BOARD CARDS (EMBER, BURGER CITY, FOOD MENU)
      ========================================================================= */}
      <section className="py-16 md:py-24 bg-[#050507] border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-14">
            <span className="font-script text-3xl text-orange-400">
              Our Special Menu
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-white mt-1">
              Taste the Best
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-2 max-w-md mx-auto">
              Fresh ingredients. Authentic flavors. Unforgettable taste.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch">
            
            {/* Card 1: EMBER */}
            <div className="bg-[#0f0f16] rounded-3xl border border-white/10 hover:border-orange-500/50 p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden group card-lift">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <span className="font-serif text-2xl font-black text-white tracking-widest uppercase">
                    EMBER
                  </span>
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest">Fine Dining</span>
                </div>

                <h3 className="font-serif text-2xl font-bold text-orange-300 leading-tight">
                  Good Food Brings People Together
                </h3>

                <div className="relative h-48 rounded-2xl overflow-hidden my-3 border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
                    alt="Ember Fine Dining"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3.5">
                    <button 
                      onClick={() => {
                        sound.playPop();
                        alert("Playing Ember Culinary Story teaser video!");
                      }}
                      className="flex items-center gap-2 bg-black/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 text-xs text-white hover:bg-orange-500 hover:text-black transition-all cursor-pointer"
                    >
                      <Play size={13} className="fill-current" />
                      <span>More Than a Meal • A Story</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  {[
                    { num: "01", label: "Exceptional Cuisine" },
                    { num: "02", label: "Elegant Atmosphere" },
                    { num: "03", label: "Memorable Experiences" }
                  ].map((feat, i) => (
                    <div 
                      key={feat.num}
                      onClick={() => {
                        sound.playPop();
                        setActiveEmberTab(i);
                      }}
                      className={`flex items-center gap-3.5 p-2.5 rounded-xl cursor-pointer transition-all ${
                        activeEmberTab === i ? 'bg-orange-500/15 border border-orange-500/40 text-orange-400' : 'hover:bg-white/5 text-gray-300'
                      }`}
                    >
                      <span className="font-mono text-xs font-bold text-orange-400">{feat.num}</span>
                      <span className="text-xs font-semibold">{feat.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-auto">
                <button
                  onClick={() => {
                    sound.playChime();
                    onOpenReserve();
                  }}
                  className="w-full py-3 bg-[#181824] hover:bg-orange-500 hover:text-black text-white text-xs font-bold uppercase tracking-wider rounded-xl border border-white/10 transition-all cursor-pointer shadow-md"
                >
                  Reserve Table at Ember
                </button>
              </div>
            </div>

            {/* Card 2: BURGER City */}
            <div className="bg-[#0b1612] rounded-3xl border border-emerald-500/30 hover:border-emerald-500/60 p-6 flex flex-col justify-between shadow-2xl relative group card-lift">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
                  <div>
                    <h3 className="font-serif text-2xl font-black text-emerald-400 tracking-wider">
                      BURGER <span className="font-script text-amber-300 lowercase text-2xl">City</span>
                    </h3>
                  </div>
                  <span className="text-[10px] bg-amber-400 text-black font-black px-3 py-1 rounded-full shadow">
                    Book a Table
                  </span>
                </div>

                {/* Burger category */}
                <div className="bg-black/40 p-3.5 rounded-xl border border-emerald-500/20">
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-2">
                    <span className="text-emerald-300 font-serif">BURGER</span>
                    <span className="text-[10px] text-gray-400 font-mono">All $5</span>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-1.5">
                    <li className="flex justify-between"><span>Chicken Burger</span><strong className="text-emerald-400 font-mono">$5</strong></li>
                    <li className="flex justify-between"><span>Beef Burger</span><strong className="text-emerald-400 font-mono">$5</strong></li>
                    <li className="flex justify-between"><span>Double Decker Burger</span><strong className="text-emerald-400 font-mono">$5</strong></li>
                  </ul>
                </div>

                {/* Chips category */}
                <div className="bg-black/40 p-3.5 rounded-xl border border-emerald-500/20">
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-2">
                    <span className="text-amber-300 font-serif">CHIPS</span>
                    <span className="text-[10px] text-gray-400 font-mono">Crispy</span>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-1.5">
                    <li className="flex justify-between"><span>Chicken & Chips</span><strong className="text-amber-400 font-mono">$5</strong></li>
                    <li className="flex justify-between"><span>Turkey & Chips</span><strong className="text-amber-400 font-mono">$5</strong></li>
                    <li className="flex justify-between"><span>French Fries</span><strong className="text-amber-400 font-mono">$5</strong></li>
                  </ul>
                </div>

                {/* Shawarma category */}
                <div className="bg-black/40 p-3.5 rounded-xl border border-emerald-500/20">
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-2">
                    <span className="text-orange-300 font-serif">SHAWARMA</span>
                    <span className="text-[10px] text-gray-400 font-mono">Rolled Fresh</span>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-1.5">
                    <li className="flex justify-between"><span>Turkey Shawarma</span><strong className="text-orange-400 font-mono">$5</strong></li>
                    <li className="flex justify-between"><span>Beef Shawarma</span><strong className="text-orange-400 font-mono">$5</strong></li>
                    <li className="flex justify-between"><span>Mixed Grill Shawarma</span><strong className="text-orange-400 font-mono">$5</strong></li>
                  </ul>
                </div>
              </div>

              <div className="pt-6 mt-auto">
                <button
                  onClick={() => {
                    sound.playPop();
                    onAddToCart({
                      id: 'burger-combo-5',
                      name: 'Burger City Feast Platter',
                      price: 299,
                      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
                      quantity: 1
                    });
                  }}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
                >
                  Order Burger Platter • $5
                </button>
              </div>
            </div>

            {/* Card 3: FOOD MENU */}
            <div className="bg-[#121014] rounded-3xl border border-orange-500/30 hover:border-orange-500/60 p-6 flex flex-col justify-between shadow-2xl group card-lift">
              <div className="space-y-4">
                <div className="text-center border-b border-white/10 pb-3">
                  <h3 className="font-serif text-2xl font-black text-white tracking-widest uppercase">
                    FOOD MENU
                  </h3>
                  <span className="text-xs text-orange-400 font-medium tracking-wide">Delicious • Healthy</span>
                </div>

                {/* Main Course */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-orange-400 bg-orange-950/60 px-2 py-0.5 rounded">
                    MAIN COURSE
                  </span>
                  <div className="text-xs text-gray-300 space-y-1.5 mt-1">
                    <div className="flex justify-between"><span>Cheeseburger</span><span className="font-bold text-white font-mono">৳200</span></div>
                    <div className="flex justify-between"><span>Cheese Sandwich</span><span className="font-bold text-white font-mono">৳250</span></div>
                    <div className="flex justify-between"><span>Chicken burgers</span><span className="font-bold text-white font-mono">৳300</span></div>
                    <div className="flex justify-between"><span>Spicy chicken</span><span className="font-bold text-white font-mono">৳350</span></div>
                  </div>
                </div>

                {/* Appetizers */}
                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded">
                    APPETIZERS
                  </span>
                  <div className="text-xs text-gray-300 space-y-1.5 mt-1">
                    <div className="flex justify-between"><span>Fruit Salad</span><span className="font-bold text-white font-mono">৳100</span></div>
                    <div className="flex justify-between"><span>Nuggets</span><span className="font-bold text-white font-mono">৳200</span></div>
                    <div className="flex justify-between"><span>French Fries</span><span className="font-bold text-white font-mono">৳250</span></div>
                  </div>
                </div>

                {/* Beverages */}
                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded">
                    BEVERAGES
                  </span>
                  <div className="text-xs text-gray-300 space-y-1.5 mt-1">
                    <div className="flex justify-between"><span>Milk Shake</span><span className="font-bold text-white font-mono">৳50</span></div>
                    <div className="flex justify-between"><span>Orange Juice</span><span className="font-bold text-white font-mono">৳70</span></div>
                    <div className="flex justify-between"><span>Coffee</span><span className="font-bold text-white font-mono">৳90</span></div>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-auto">
                <button
                  onClick={() => {
                    sound.playPop();
                    alert("Complete Food Menu document loaded!");
                  }}
                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 text-black text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
                >
                  View Full Menu
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
