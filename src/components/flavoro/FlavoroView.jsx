import React, { useState, useRef } from 'react';
import { 
  Utensils, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  Phone, 
  Mail, 
  MapPin, 
  Play,
  Heart,
  Sparkles
} from 'lucide-react';
import { InstagramIcon, FacebookIcon, YoutubeIcon, TwitterIcon } from '../SocialIcons';
import { flavoroData } from '../../data/restaurantData';

export default function FlavoroView({ onOpenReserve, onAddToCart }) {
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [activeEmberTab, setActiveEmberTab] = useState(0);
  const categoryScrollRef = useRef(null);

  const scrollCategories = (direction) => {
    if (categoryScrollRef.current) {
      const scrollAmount = direction === 'left' ? -250 : 250;
      categoryScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#050506] text-white font-sans min-h-screen selection:bg-orange-500 selection:text-black">
      
      {/* Flavoro Header */}
      <header className="sticky top-0 z-40 bg-[#070709]/95 backdrop-blur-md border-b border-orange-500/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-orange-500/40 flex items-center justify-center text-orange-400 bg-orange-950/20 shadow-sm">
                <Utensils size={18} />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold tracking-wider text-orange-400">
                  {flavoroData.brand.name}
                </span>
                <span className="text-[9px] uppercase tracking-[0.25em] text-gray-400 -mt-1 font-semibold">
                  {flavoroData.brand.sub}
                </span>
              </div>
            </div>

            {/* Nav Links */}
            <nav className="hidden md:flex items-center space-x-7 text-xs font-semibold tracking-wider">
              {flavoroData.navLinks.map((item, idx) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase().replace(/\s+/g, '')}`}
                  className={`transition-colors py-1 ${
                    idx === 0 ? 'text-orange-400 border-b-2 border-orange-400 font-bold' : 'text-gray-300 hover:text-orange-300'
                  }`}
                >
                  {item}
                </a>
              ))}
            </nav>

            {/* Book a Table button */}
            <div className="flex items-center">
              <button
                onClick={onOpenReserve}
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-extrabold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Calendar size={13} />
                <span>Book a Table</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Flavoro Hero Section */}
      <section className="relative py-12 md:py-20 overflow-hidden flavoro-bg border-b border-orange-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <span className="font-script text-2xl md:text-3xl text-orange-400 drop-shadow-[0_0_10px_rgba(249,115,22,0.4)]">
                {flavoroData.hero.tag}
              </span>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight leading-tight">
                <span className="text-white block">Delicious Food</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-400 to-orange-500 block font-script text-5xl sm:text-6xl md:text-7xl">
                  Made with Love ♡
                </span>
              </h1>

              <p className="text-sm md:text-base text-gray-300 max-w-lg leading-relaxed">
                {flavoroData.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => alert("Exploring Flavoro gourmet catalog!")}
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-extrabold text-xs uppercase tracking-wider px-7 py-3.5 rounded-full shadow-lg shadow-orange-500/30 flex items-center gap-2 transition-all transform hover:scale-105 cursor-pointer"
                >
                  <Utensils size={15} />
                  <span>{flavoroData.hero.btnPrimary}</span>
                </button>

                <button
                  onClick={onOpenReserve}
                  className="bg-[#121217] hover:bg-[#1a1a22] text-gray-200 hover:text-orange-400 font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-full border border-white/20 hover:border-orange-500/40 flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Calendar size={14} className="text-orange-400" />
                  <span>{flavoroData.hero.btnSecondary}</span>
                </button>
              </div>
            </div>

            {/* Right Visual Plate */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <div className="relative w-full max-w-[500px] aspect-square flex items-center justify-center">
                
                {/* Back glow */}
                <div className="absolute inset-0 bg-orange-600/15 rounded-full blur-3xl pointer-events-none" />

                {/* Dish presentation */}
                <div className="relative w-[90%] h-[90%] rounded-full overflow-hidden border-4 border-orange-500/30 shadow-2xl group">
                  <img
                    src={flavoroData.hero.image}
                    alt="Delicious Food Platter"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Carousel dots */}
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex items-center space-x-2 bg-black/60 px-3 py-1 rounded-full border border-white/10">
                  {[0, 1, 2, 3].map((dot) => (
                    <span 
                      key={dot} 
                      className={`h-2 rounded-full transition-all ${
                        dot === 0 ? 'w-5 bg-orange-400' : 'w-2 bg-gray-600'
                      }`}
                    />
                  ))}
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Categories Slider Strip */}
      <section className="py-10 bg-[#08080b] border-b border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center">
            
            {/* Scroll Left */}
            <button
              onClick={() => scrollCategories('left')}
              className="absolute -left-2 z-20 w-8 h-8 rounded-full bg-black/80 border border-orange-500/40 text-orange-400 hover:bg-orange-500 hover:text-black flex items-center justify-center transition-all cursor-pointer shadow-lg"
            >
              <ChevronLeft size={16} />
            </button>

            {/* Categories container */}
            <div 
              ref={categoryScrollRef}
              className="flex items-center gap-6 overflow-x-auto no-scrollbar py-2 px-8 w-full scroll-smooth"
            >
              {flavoroData.categories.map((cat, idx) => (
                <div
                  key={cat.name}
                  onClick={() => setActiveCategoryIdx(idx)}
                  className="flex flex-col items-center flex-shrink-0 group cursor-pointer"
                >
                  <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden p-1 border-2 transition-all ${
                    activeCategoryIdx === idx
                      ? 'border-orange-500 glow-orange scale-105'
                      : 'border-white/10 hover:border-orange-400/50'
                  }`}>
                    <img 
                      src={cat.image} 
                      alt={cat.name} 
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <span className={`mt-2 text-xs font-bold tracking-wider transition-colors ${
                    activeCategoryIdx === idx ? 'text-orange-400' : 'text-gray-300 group-hover:text-white'
                  }`}>
                    {cat.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Scroll Right */}
            <button
              onClick={() => scrollCategories('right')}
              className="absolute -right-2 z-20 w-8 h-8 rounded-full bg-black/80 border border-orange-500/40 text-orange-400 hover:bg-orange-500 hover:text-black flex items-center justify-center transition-all cursor-pointer shadow-lg"
            >
              <ChevronRight size={16} />
            </button>

          </div>
        </div>
      </section>

      {/* Special Offer 50% Off Banner */}
      <section className="py-12 bg-[#060608] border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-[#0d0d12] rounded-2xl border border-orange-500/30 p-6 sm:p-8 overflow-hidden shadow-2xl">
            
            {/* Background elements */}
            <div className="absolute right-0 top-0 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
              
              {/* Left Promo text */}
              <div className="lg:col-span-4 space-y-3">
                <span className="font-script text-2xl text-orange-400 block">
                  {flavoroData.specialOffer.badge}
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif font-black text-white leading-tight">
                  Get <span className="text-orange-400">50% off</span> on Your Favourite Food!
                </h3>
                <p className="text-xs text-gray-300">
                  {flavoroData.specialOffer.subtitle}
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => alert("50% discount voucher applied to your session!")}
                    className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-lg shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{flavoroData.specialOffer.cta}</span>
                  </button>
                </div>
              </div>

              {/* Center Food Platter Visual */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full max-w-sm h-48 sm:h-56 rounded-xl overflow-hidden shadow-xl border border-white/10 group">
                  <img
                    src={flavoroData.specialOffer.image}
                    alt="Special Feast Platter"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>

              {/* Right Golden Brush Badge */}
              <div className="lg:col-span-3 flex flex-col items-center justify-center text-center p-4 bg-orange-500/10 rounded-xl border border-orange-500/30">
                <div className="font-script text-3xl text-amber-400 transform -rotate-6 font-bold leading-none">
                  Fresh
                </div>
                <div className="font-serif text-2xl font-black text-orange-400 uppercase tracking-widest mt-1">
                  Tasty
                </div>
                <div className="font-script text-2xl text-amber-300 transform rotate-3 font-semibold">
                  Healthy
                </div>
                <div className="mt-3">
                  <button 
                    onClick={() => alert("Certified farm-to-table freshness guaranteed!")}
                    className="w-8 h-8 rounded-full bg-orange-500 text-black flex items-center justify-center hover:scale-110 transition-transform mx-auto"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Our Special Menu - Taste the Best (3 Interactive Digital Menu Board Cards) */}
      <section className="py-16 md:py-24 bg-[#050507]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-12">
            <span className="font-script text-2xl text-orange-400">
              {flavoroData.specialMenu.tag}
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-white mt-1">
              Taste the Best
            </h2>
            <p className="text-xs text-gray-400 mt-2 max-w-md mx-auto">
              {flavoroData.specialMenu.subtitle}
            </p>
          </div>

          {/* The 3 Showcase Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            
            {/* Card 1: EMBER */}
            <div className="bg-[#0f0f15] rounded-2xl border border-white/10 p-5 flex flex-col justify-between shadow-2xl relative overflow-hidden group hover:border-orange-500/40 transition-all">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xl font-black text-white tracking-widest uppercase">
                    EMBER
                  </span>
                  <span className="text-[10px] text-gray-400 uppercase">A Modern Dining Experience</span>
                </div>

                <h3 className="font-serif text-2xl font-bold text-orange-300 leading-tight">
                  Good Food Brings People Together
                </h3>

                <div className="relative h-44 rounded-xl overflow-hidden my-3 border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
                    alt="Ember Fine Dining"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-3">
                    <button 
                      onClick={() => alert("Playing Ember Culinary Story teaser video!")}
                      className="flex items-center gap-2 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20 text-xs text-white hover:bg-orange-500 hover:text-black transition-colors"
                    >
                      <Play size={12} className="fill-current" />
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
                      onClick={() => setActiveEmberTab(i)}
                      className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                        activeEmberTab === i ? 'bg-orange-500/15 border border-orange-500/30' : 'hover:bg-white/5'
                      }`}
                    >
                      <span className="font-mono text-xs font-bold text-orange-400">{feat.num}</span>
                      <span className="text-xs font-medium text-gray-200">{feat.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-auto">
                <button
                  onClick={onOpenReserve}
                  className="w-full py-2.5 bg-[#181824] hover:bg-orange-500 hover:text-black text-white text-xs font-bold uppercase rounded-lg border border-white/10 transition-colors"
                >
                  Reserve Table at Ember
                </button>
              </div>
            </div>

            {/* Card 2: BURGER City */}
            <div className="bg-[#0b1712] rounded-2xl border border-emerald-500/20 p-5 flex flex-col justify-between shadow-2xl relative group hover:border-emerald-500/40 transition-all">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-xl font-black text-emerald-400 tracking-wider">
                      BURGER <span className="font-script text-amber-300 lowercase text-xl">City</span>
                    </h3>
                  </div>
                  <span className="text-[10px] bg-amber-400 text-black font-extrabold px-2.5 py-1 rounded">
                    Book a Table
                  </span>
                </div>

                {/* Burger category */}
                <div className="bg-black/40 p-3 rounded-xl border border-emerald-500/10">
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-2">
                    <span className="text-emerald-300 font-serif">BURGER</span>
                    <span className="text-[10px] text-gray-400">All $5</span>
                  </div>
                  <ul className="text-[11px] text-gray-300 space-y-1">
                    <li className="flex justify-between"><span>Chicken Burger</span><strong className="text-emerald-400">$5</strong></li>
                    <li className="flex justify-between"><span>Beef Burger</span><strong className="text-emerald-400">$5</strong></li>
                    <li className="flex justify-between"><span>Double Decker Burger</span><strong className="text-emerald-400">$5</strong></li>
                  </ul>
                </div>

                {/* Chips category */}
                <div className="bg-black/40 p-3 rounded-xl border border-emerald-500/10">
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-2">
                    <span className="text-amber-300 font-serif">CHIPS</span>
                    <span className="text-[10px] text-gray-400">Crispy</span>
                  </div>
                  <ul className="text-[11px] text-gray-300 space-y-1">
                    <li className="flex justify-between"><span>Chicken & Chips</span><strong className="text-amber-400">$5</strong></li>
                    <li className="flex justify-between"><span>Turkey & Chips</span><strong className="text-amber-400">$5</strong></li>
                    <li className="flex justify-between"><span>French Fries</span><strong className="text-amber-400">$5</strong></li>
                  </ul>
                </div>

                {/* Shawarma category */}
                <div className="bg-black/40 p-3 rounded-xl border border-emerald-500/10">
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-2">
                    <span className="text-orange-300 font-serif">SHAWARMA</span>
                    <span className="text-[10px] text-gray-400">Rolled Fresh</span>
                  </div>
                  <ul className="text-[11px] text-gray-300 space-y-1">
                    <li className="flex justify-between"><span>Turkey Shawarma</span><strong className="text-orange-400">$5</strong></li>
                    <li className="flex justify-between"><span>Beef Shawarma</span><strong className="text-orange-400">$5</strong></li>
                    <li className="flex justify-between"><span>Mixed Grill Shawarma</span><strong className="text-orange-400">$5</strong></li>
                  </ul>
                </div>
              </div>

              <div className="pt-4 mt-auto">
                <button
                  onClick={() => onAddToCart({
                    id: 'burger-combo-5',
                    name: 'Burger City Feast Platter',
                    price: 299,
                    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
                    quantity: 1
                  })}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white text-xs font-bold uppercase rounded-lg transition-all"
                >
                  Order Burger Platter
                </button>
              </div>
            </div>

            {/* Card 3: FOOD MENU */}
            <div className="bg-[#121010] rounded-2xl border border-orange-500/20 p-5 flex flex-col justify-between shadow-2xl group hover:border-orange-500/40 transition-all">
              <div className="space-y-4">
                <div className="text-center border-b border-white/10 pb-2">
                  <h3 className="font-serif text-xl font-black text-white tracking-widest uppercase">
                    FOOD MENU
                  </h3>
                  <span className="text-[11px] text-orange-400 font-medium">Delicious • Healthy</span>
                </div>

                {/* Main Course list */}
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-400 bg-orange-950/60 px-2 py-0.5 rounded">
                    MAIN COURSE
                  </span>
                  <div className="text-[11px] text-gray-300 space-y-1 mt-1">
                    <div className="flex justify-between"><span>Cheeseburger</span><span className="font-bold text-white">৳200</span></div>
                    <div className="flex justify-between"><span>Cheese Sandwich</span><span className="font-bold text-white">৳250</span></div>
                    <div className="flex justify-between"><span>Chicken burgers</span><span className="font-bold text-white">৳300</span></div>
                    <div className="flex justify-between"><span>Spicy chicken</span><span className="font-bold text-white">৳350</span></div>
                  </div>
                </div>

                {/* Appetizers list */}
                <div className="space-y-1 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded">
                    APPETIZERS
                  </span>
                  <div className="text-[11px] text-gray-300 space-y-1 mt-1">
                    <div className="flex justify-between"><span>Fruit Salad</span><span className="font-bold text-white">৳100</span></div>
                    <div className="flex justify-between"><span>Nuggets</span><span className="font-bold text-white">৳200</span></div>
                    <div className="flex justify-between"><span>French Fries</span><span className="font-bold text-white">৳250</span></div>
                  </div>
                </div>

                {/* Beverages list */}
                <div className="space-y-1 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded">
                    BEVERAGES
                  </span>
                  <div className="text-[11px] text-gray-300 space-y-1 mt-1">
                    <div className="flex justify-between"><span>Milk Shake</span><span className="font-bold text-white">৳50</span></div>
                    <div className="flex justify-between"><span>Orange Juice</span><span className="font-bold text-white">৳70</span></div>
                    <div className="flex justify-between"><span>Coffee</span><span className="font-bold text-white">৳90</span></div>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-auto">
                <button
                  onClick={() => alert("Full Food Menu downloaded / opened!")}
                  className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 text-black text-xs font-bold uppercase rounded-lg transition-all"
                >
                  View Full Menu
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Flavoro Footer */}
      <footer className="bg-[#030304] border-t border-white/10 py-10 text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/5">
            
            {/* Logo */}
            <div className="flex items-center gap-2">
              <Utensils size={18} className="text-orange-400" />
              <span className="font-serif text-xl font-bold text-white">
                Flavoro <span className="text-orange-400 text-xs tracking-widest">RESTAURANT</span>
              </span>
            </div>

            {/* Contacts */}
            <div className="flex flex-wrap items-center gap-6 text-xs">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-orange-400" />
                <span>{flavoroData.footer.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-orange-400" />
                <span>{flavoroData.footer.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-orange-400" />
                <span>{flavoroData.footer.address}</span>
              </div>
            </div>

            {/* Social */}
            <div className="flex items-center space-x-3">
              <a href="#" className="w-7 h-7 rounded-full bg-white/5 hover:bg-orange-500 hover:text-black flex items-center justify-center transition-colors">
                <FacebookIcon size={14} />
              </a>
              <a href="#" className="w-7 h-7 rounded-full bg-white/5 hover:bg-orange-500 hover:text-black flex items-center justify-center transition-colors">
                <InstagramIcon size={14} />
              </a>
              <a href="#" className="w-7 h-7 rounded-full bg-white/5 hover:bg-orange-500 hover:text-black flex items-center justify-center transition-colors">
                <YoutubeIcon size={14} />
              </a>
              <a href="#" className="w-7 h-7 rounded-full bg-white/5 hover:bg-orange-500 hover:text-black flex items-center justify-center transition-colors">
                <TwitterIcon size={14} />
              </a>
            </div>

          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-gray-500">
            <p>© 2025 Flavoro Restaurant. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-gray-300">Privacy Policy</a>
              <span>•</span>
              <a href="#" className="hover:text-gray-300">Terms & Conditions</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
