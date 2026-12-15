import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Flame, Clock, Users, ShieldCheck, Plus, Minus, ArrowLeft, ArrowRight, Check, Sparkles, Tag, Gift } from 'lucide-react';
import { sound } from '../utils/audio';

const BUNDLE_DATA = {
  'bundle-family-feast': {
    id: 'bundle-family-feast',
    name: 'The Grand Wood-Fired Feast',
    originalPrice: '$78',
    discountPrice: '$49',
    usd: 49,
    serves: 'Serves 4 - 5 Diners',
    savings: 'Save $29 (37% OFF)',
    badge: '👑 Most Popular Family Pack',
    prepTime: '25 mins',
    calories: '2,800 kcal (Sharing)',
    img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80',
    description:
      'The definitive Flavoro gathering feast. Freshly baked artisan pizzas, succulent charcoal herb chicken, seasoned truffle parmigiano fries, and chilled citrus spritzers.',
    inclusions: [
      { name: '2 Large Artisan Sourdough Pizzas', desc: 'Choice of Truffle Funghi, Diavola Rustica, or Classic Margherita D.O.P.' },
      { name: '1 Charcoal Herb Chicken Platter', desc: 'Slow-smoked half chicken with rosemary glaze & garlic aioli' },
      { name: '1 Platter of Truffle Parmigiano Fries', desc: 'Hand-cut russet potatoes dusted with aged parmesan & truffle salt' },
      { name: '1 Large Italian Garden Salad', desc: 'Wild arugula, heirloom cherry tomatoes & balsamic reduction' },
      { name: '4 Artisanal Botanical Spritzers', desc: 'Blood orange & rosemary cold-pressed infusions' },
    ],
  },
  'bundle-date-night': {
    id: 'bundle-date-night',
    name: 'Duo Romance Tasting Set',
    originalPrice: '$54',
    discountPrice: '$36',
    usd: 36,
    serves: 'Crafted for 2 Diners',
    savings: 'Save $18 (33% OFF)',
    badge: '✨ Romantic Date Night',
    prepTime: '20 mins',
    calories: '1,650 kcal (Sharing)',
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
    description:
      'Curated for intimate date nights. Featuring handcrafted pasta, your choice of artisan pizza, sparkling fruit shrub tonics, and our legendary molten chocolate dessert.',
    inclusions: [
      { name: '1 Wood-Fired Artisan Pizza', desc: 'Choice of Diavola or Truffle Wild Funghi' },
      { name: '1 Handmade Fettuccine al Tartufo Pasta', desc: 'Rich butter sauce, fresh thyme & shaved white truffles' },
      { name: '2 Chilled Blood Orange Spritz Beverages', desc: 'Botanical sparkling mocktails in wine stemware' },
      { name: '1 Belgian Molten Lava Cake', desc: 'Served warm with Sicilian pistachio gelato' },
    ],
  },
  'bundle-carnivore-royale': {
    id: 'bundle-carnivore-royale',
    name: 'Royal Charcoal Meat Platter',
    originalPrice: '$68',
    discountPrice: '$45',
    usd: 45,
    serves: 'Serves 2 - 3 Diners',
    savings: 'Save $23 (34% OFF)',
    badge: '🔥 Meat Lover Signature',
    prepTime: '22 mins',
    calories: '2,200 kcal (Sharing)',
    img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80',
    description:
      'An uncompromised tribute to smoke and live fire. Sliced dry-aged Angus ribeye, spiced tender lamb cutlets, roasted bone marrow, and warm crusty sourdough.',
    inclusions: [
      { name: 'Charcoal-Grilled Prime Angus Ribeye (12 oz)', desc: 'Dry-aged 45 days, carved with chimichurri butter' },
      { name: 'Herb-Smoked Spiced Lamb Cutlets', desc: 'Glazed with pomegranate molasses & wild sumac' },
      { name: 'Wood-Roasted Garlic Bone Marrow', desc: 'Served with charred sourdough toast' },
      { name: 'Truffle Herb Fries & House Pickles', desc: 'Hand-cut fries with house-smoked garlic mayo' },
    ],
  },
};

export default function BundleDetailPage({ bundleId, onAddToCart, onNavigateHome, onNavigateOffers, onOpenBooking }) {
  const [qty, setQty] = useState(1);
  const [selectedPizza, setSelectedPizza] = useState('truffle');
  const [selectedDrink, setSelectedDrink] = useState('blood-orange');
  const [addedAnimation, setAddedAnimation] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [bundleId]);

  const bundle = BUNDLE_DATA[bundleId] || BUNDLE_DATA['bundle-family-feast'];

  const handleAddToCart = () => {
    sound.playAdd();
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 2000);

    onAddToCart({
      id: `${bundle.id}-${selectedPizza}-${selectedDrink}`,
      name: `${bundle.name} (Choice: ${selectedPizza.toUpperCase()} + ${selectedDrink.toUpperCase()})`,
      priceDisplay: bundle.discountPrice,
      usd: bundle.usd,
      qty: qty,
      img: bundle.img,
    });
  };

  return (
    <div className="min-h-screen bg-[#070504] text-white selection:bg-[#FF5500] selection:text-black pt-28 pb-24">
      {/* Breadcrumb Navigation Bar */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 flex items-center justify-between border-b border-white/[0.06] text-xs text-white/50 font-mono">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sound.playPop();
              if (onNavigateHome) onNavigateHome();
            }}
            className="hover:text-[#FF5500] transition-colors"
          >
            Home
          </button>
          <span>/</span>
          <button
            onClick={() => {
              sound.playPop();
              if (onNavigateOffers) onNavigateOffers();
            }}
            className="hover:text-[#FF5500] transition-colors"
          >
            Offers
          </button>
          <span>/</span>
          <span className="text-[#FF5500] font-semibold">{bundle.name}</span>
        </div>

        <button
          onClick={() => {
            sound.playPop();
            if (onNavigateOffers) onNavigateOffers();
          }}
          className="flex items-center gap-1.5 text-xs text-white/70 hover:text-[#FF5500] transition-colors font-sans"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Offers</span>
        </button>
      </div>

      {/* Main Bundle Overview & Customizer */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-14 items-start">
          
          {/* Left Column: Bundle Hero Imagery & Highlights */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[16/10] rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl group">
              <img
                src={bundle.img}
                alt={bundle.name}
                className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

              <div className="absolute top-5 left-5 bg-[#FF5500] text-black text-[11px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-lg">
                {bundle.badge}
              </div>

              <div className="absolute top-5 right-5 bg-black/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 text-xs text-emerald-400 font-bold font-mono">
                {bundle.savings}
              </div>

              <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-xs text-white/80 font-mono">
                <span className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg">
                  <Users className="w-3.5 h-3.5 text-[#FF5500]" /> {bundle.serves}
                </span>
                <span className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg">
                  <Clock className="w-3.5 h-3.5 text-[#FF5500]" /> {bundle.prepTime}
                </span>
              </div>
            </div>

            {/* Inclusions Breakdown */}
            <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4">
              <h3 className="font-serif font-bold text-lg text-white flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#FF5500]" />
                <span>Everything Included in this Feast:</span>
              </h3>

              <div className="space-y-3">
                {bundle.inclusions.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-2.5 rounded-xl bg-black/30 border border-white/[0.04]">
                    <Check className="w-4 h-4 text-[#FF5500] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-white">{item.name}</p>
                      <p className="text-[11px] text-white/50">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Customization & Pricing */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs text-[#FF5500] font-semibold tracking-wider uppercase font-mono">
                Chef Curated Feast Bundle
              </span>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-white tracking-tight leading-tight mt-1">
                {bundle.name}
              </h1>

              <div className="flex items-baseline gap-4 mt-3">
                <span className="font-serif font-black text-4xl text-[#FF5500]">{bundle.discountPrice}</span>
                <span className="text-lg line-through text-white/40 font-mono">{bundle.originalPrice}</span>
                <span className="text-xs text-emerald-400 font-bold bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full">
                  Instant Savings Applied
                </span>
              </div>

              <p className="text-sm text-white/70 leading-relaxed font-light mt-4">
                {bundle.description}
              </p>
            </div>

            {/* Customization Selectors */}
            <div className="space-y-4 pt-3 border-t border-white/[0.08]">
              <div>
                <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2 font-mono">
                  1. Customize Your Primary Pizza
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'truffle', name: 'Truffle & Wild Funghi', tag: 'Chef Favorite' },
                    { id: 'diavola', name: 'Calabrian Diavola Rustica', tag: 'Spicy' },
                    { id: 'margherita', name: 'Classic Margherita D.O.P.', tag: 'Vegetarian' },
                    { id: 'quattro', name: 'Quattro Formaggi al Tartufo', tag: 'Rich 4-Cheese' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        sound.playPop();
                        setSelectedPizza(p.id);
                      }}
                      className={`p-3 rounded-2xl text-left border transition-all ${
                        selectedPizza === p.id
                          ? 'bg-[#FF5500]/10 border-[#FF5500] text-white shadow-md'
                          : 'bg-black/40 border-white/10 text-white/60 hover:border-white/20'
                      }`}
                    >
                      <span className="text-xs font-bold block">{p.name}</span>
                      <span className="text-[10px] text-white/40 block">{p.tag}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2 font-mono">
                  2. Select Beverage Infusion Flavor
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'blood-orange', name: 'Blood Orange & Rosemary Spritz' },
                    { id: 'smoked-berry', name: 'Smoked Blackberry Botanical Shrub' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      onClick={() => {
                        sound.playPop();
                        setSelectedDrink(d.id);
                      }}
                      className={`p-3 rounded-2xl text-left border transition-all ${
                        selectedDrink === d.id
                          ? 'bg-[#FF5500]/10 border-[#FF5500] text-white shadow-md'
                          : 'bg-black/40 border-white/10 text-white/60 hover:border-white/20'
                      }`}
                    >
                      <span className="text-xs font-bold block">{d.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Row */}
            <div className="pt-4 border-t border-white/[0.08] flex items-center gap-4">
              <div className="flex items-center bg-white/[0.04] border border-white/10 rounded-2xl px-3 py-2">
                <button
                  onClick={() => {
                    sound.playPop();
                    setQty((prev) => Math.max(1, prev - 1));
                  }}
                  className="p-1 text-white/60 hover:text-white rounded"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono font-black text-sm text-white">
                  {qty}
                </span>
                <button
                  onClick={() => {
                    sound.playPop();
                    setQty((prev) => prev + 1);
                  }}
                  className="p-1 text-white/60 hover:text-white rounded"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-[#FF5500]/20 flex items-center justify-center gap-2"
              >
                {addedAnimation ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Feast Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>Order Feast Bundle • {bundle.discountPrice}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
