import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Flame, Clock, Sparkles, Tag, Check, ArrowRight, Gift, Trophy, ShieldCheck, Plus, ShoppingBag } from 'lucide-react';
import { sound } from '../utils/audio';
import OffersBentoGrid from '../components/flavoro/OffersBentoGrid';

export default function OffersPage({ onAddToCart, onNavigateHome, onOpenCart, onOpenBooking, promoDiscountActive, onTogglePromo, onSelectBundle, cms }) {
  const pg = cms?.pages?.offersPage || {};
  const [voucherInput, setVoucherInput] = useState('');
  const [voucherStatus, setVoucherStatus] = useState(null); // 'valid' | 'invalid'
  const [activeTier, setActiveTier] = useState('gold'); // 'silver' | 'gold' | 'black'

  // Dynamic countdown timer
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 28, seconds: 45 });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const bundles = Array.isArray(pg.bundles) ? pg.bundles : [
    {
      id: 'bundle-family-feast',
      name: 'The Grand Wood-Fired Feast',
      originalPrice: '$78',
      discountPrice: '$49',
      usd: 49,
      serves: 'Serves 4 - 5 Diners',
      savings: 'Save $29 (37% OFF)',
      includes: [
        '2 Large Wood-Fired Artisan Pizzas (Choice of any)',
        '1 Platter of Charcoal Herb-Crusted Chicken & Fries',
        '1 Large Crispy Garden Truffle Salad',
        '4 Artisanal Citrus Spritz Beverages',
      ],
      badge: '👑 Most Popular Family Pack',
      img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'bundle-date-night',
      name: 'Duo Romance Tasting Set',
      originalPrice: '$54',
      discountPrice: '$36',
      usd: 36,
      serves: 'Crafted for 2 Diners',
      savings: 'Save $18 (33% OFF)',
      includes: [
        '1 Truffle Funghi or Diavola Artisan Pizza',
        '1 Handmade Fettuccine al Tartufo Pasta',
        '2 Glasses of Sparkling Blood Orange Shrub',
        '1 Warm Belgian Chocolate Lava Cake with Gelato',
      ],
      badge: '✨ Romantic Date Night',
      img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'bundle-carnivore-royale',
      name: 'Royal Charcoal Meat Platter',
      originalPrice: '$68',
      discountPrice: '$45',
      usd: 45,
      serves: 'Serves 2 - 3 Diners',
      savings: 'Save $23 (34% OFF)',
      includes: [
        'Charcoal-Grilled Prime Angus Ribeye Strips',
        'Smoked Spiced Lamb Cutlets with Chimichurri',
        'Wood-Roasted Bone Marrow & Garlic Sourdough',
        'Truffle Parmigiano Hand-Cut Fries',
      ],
      badge: '🔥 Meat Lover Signature',
      img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    },
  ];

  const handleApplyVoucher = (e) => {
    e.preventDefault();
    sound.playPop();
    const cleanCode = voucherInput.trim().toUpperCase();
    if (cleanCode === 'FLAVORO50' || cleanCode === 'CRUNCH50' || cleanCode === 'FEAST50') {
      setVoucherStatus('valid');
      if (onTogglePromo && !promoDiscountActive) {
        onTogglePromo();
      }
    } else {
      setVoucherStatus('invalid');
    }
  };

  return (
    <div className="min-h-screen bg-[#070504] text-white selection:bg-[#FF5500] selection:text-black pt-28 pb-24">
      {/* 1. Deals Hero Banner with Live Countdown */}
      <section className="relative px-6 py-12 md:py-16 text-center overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,85,0,0.18)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070504]/50 via-transparent to-[#070504] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-xs font-semibold tracking-wider uppercase border border-[#FF5500]/20">
            <Flame className="w-3.5 h-3.5 animate-pulse" />
            <span>{pg.heroBadge || 'Weekend Crunch Fest & Feasts'}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white">
            {pg.heroTitle || 'Exclusive Dining Offers & Feasts'}
          </h1>

          <p className="text-sm md:text-base text-white/70 max-w-2xl mx-auto font-light leading-relaxed">
            {pg.heroSubtitle || 'Feast with family and loved ones with curated multi-course bundles, special weekday chef tastings, and direct 50% discount vouchers.'}
          </p>

          {/* Breadcrumb Navigation */}
          <div className="flex items-center justify-center gap-2 text-xs text-white/40 pt-1 font-mono">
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
            <span className="text-[#FF5500]">Special Offers</span>
          </div>

          {/* Countdown Clock */}
          <div className="pt-6">
            <div className="inline-flex items-center gap-3 bg-[#120F0D]/90 border border-[#FF5500]/30 px-6 py-3.5 rounded-2xl shadow-2xl backdrop-blur-md">
              <Clock className="w-5 h-5 text-[#FF5500]" />
              <span className="text-xs uppercase tracking-wider text-white/70 font-semibold">Weekend Promo Ends In:</span>
              <div className="flex items-center gap-1.5 font-mono font-black text-[#FF5500] text-lg sm:text-xl">
                <span className="bg-black/60 px-2 py-1 rounded-lg border border-white/10">{String(timeLeft.hours).padStart(2, '0')}h</span>
                <span>:</span>
                <span className="bg-black/60 px-2 py-1 rounded-lg border border-white/10">{String(timeLeft.minutes).padStart(2, '0')}m</span>
                <span>:</span>
                <span className="bg-black/60 px-2 py-1 rounded-lg border border-white/10">{String(timeLeft.seconds).padStart(2, '0')}s</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Signature Bento Deals Grid (Exact Nike-Style Asymmetric Architecture) */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <OffersBentoGrid
          onAddToCart={onAddToCart}
          onOpenCart={onOpenCart}
          onOpenReserve={onOpenBooking}
          onSelectBundle={onSelectBundle}
        />
      </section>

      {/* 3. Family & Group Sharing Bundles */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-12 border-t border-white/[0.06]">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">Curated Feasts</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">Family & Sharing Bundles</h2>
          <p className="text-xs sm:text-sm text-white/60">Designed to delight groups with balanced selections of wood-fired specialties at extraordinary value.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {bundles.map((bundle) => (
            <div
              key={bundle.id}
              className="group bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/50 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl flex flex-col justify-between"
            >
              {/* Image & Badges */}
              <div
                onClick={() => {
                  sound.playPop();
                  if (onSelectBundle) onSelectBundle(bundle.id);
                }}
                className="relative aspect-[16/10] overflow-hidden bg-black cursor-pointer"
              >
                <img
                  src={bundle.img}
                  alt={bundle.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#120F0D] via-transparent to-transparent pointer-events-none" />

                <div className="absolute top-4 left-4 bg-[#FF5500] text-black font-extrabold text-[10px] tracking-wider uppercase px-3 py-1 rounded-full shadow-lg">
                  {bundle.badge}
                </div>

                <div className="absolute bottom-3 left-4 text-xs font-medium text-white/90 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-lg">
                  {bundle.serves}
                </div>

                <div className="absolute bottom-3 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-[#FF5500] text-black font-bold text-[11px] px-2.5 py-1 rounded-md shadow flex items-center gap-1">
                  <span>View Details</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>

              {/* Card Details */}
              <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3
                    onClick={() => {
                      sound.playPop();
                      if (onSelectBundle) onSelectBundle(bundle.id);
                    }}
                    className="font-serif font-bold text-2xl text-white group-hover:text-[#FF5500] transition-colors cursor-pointer"
                  >
                    {bundle.name}
                  </h3>

                  <div className="flex items-baseline gap-3 mt-2">
                    <span className="font-serif font-black text-2xl text-[#FF5500]">{bundle.discountPrice}</span>
                    <span className="text-sm line-through text-white/40">{bundle.originalPrice}</span>
                    <span className="text-xs text-emerald-400 font-semibold">{bundle.savings}</span>
                  </div>

                  {/* Bullet Inclusions */}
                  <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-2">
                    <p className="text-[11px] text-white/50 uppercase tracking-wider font-semibold">What is included:</p>
                    {bundle.includes.map((inc, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-white/75">
                        <Check className="w-3.5 h-3.5 text-[#FF5500] shrink-0 mt-0.5" />
                        <span>{inc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add Bundle to Cart + View Details Controls */}
                <div className="pt-4 border-t border-white/[0.06] space-y-2">
                  <button
                    onClick={() => {
                      sound.playPop();
                      onAddToCart({
                        id: bundle.id,
                        name: bundle.name,
                        priceDisplay: bundle.discountPrice,
                        usd: bundle.usd,
                        img: bundle.img,
                      });
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all shadow-lg shadow-[#FF5500]/15 active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Quick Add Feast ({bundle.discountPrice})</span>
                  </button>

                  <button
                    onClick={() => {
                      sound.playPop();
                      if (onSelectBundle) onSelectBundle(bundle.id);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white font-medium text-xs transition-colors cursor-pointer border border-white/5"
                  >
                    <span>Customize Inclusions & Tasting Notes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Promo Code Redemption & Voucher Tool */}
      <section className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-[#120F0D] border border-[#FF5500]/30 rounded-3xl p-8 sm:p-10 text-center relative overflow-hidden shadow-2xl">
          <div className="max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FF5500]/10 border border-[#FF5500]/20 flex items-center justify-center text-[#FF5500] mx-auto">
              <Tag className="w-6 h-6" />
            </div>

            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">Have a Flavoro Dining Voucher?</h3>
            <p className="text-xs sm:text-sm text-white/60">
              Apply code <span className="font-mono font-bold text-[#FF5500] bg-black/40 px-2 py-0.5 rounded border border-white/10">FLAVORO50</span> to claim 50% discount on your entire cart.
            </p>

            <form onSubmit={handleApplyVoucher} className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <input
                type="text"
                value={voucherInput}
                onChange={(e) => {
                  setVoucherInput(e.target.value);
                  setVoucherStatus(null);
                }}
                placeholder="Enter promo code (e.g. FLAVORO50)"
                className="w-full sm:flex-1 bg-black/60 border border-white/15 rounded-xl py-3 px-4 text-xs font-mono uppercase tracking-wider text-white placeholder-white/30 focus:outline-none focus:border-[#FF5500]"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#FF5500] hover:bg-[#FFA000] text-black font-bold text-xs uppercase tracking-wider transition-all"
              >
                Apply Voucher
              </button>
            </form>

            {voucherStatus === 'valid' && (
              <p className="text-xs text-emerald-400 font-semibold flex items-center justify-center gap-1.5 pt-1">
                <Check className="w-3.5 h-3.5" /> Voucher FLAVORO50 successfully applied! 50% discount active.
              </p>
            )}

            {voucherStatus === 'invalid' && (
              <p className="text-xs text-red-400 font-semibold pt-1">
                Invalid voucher code. Please try code FLAVORO50.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 4. Flavoro Connoisseurs Loyalty Program Tiers */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">Loyalty Rewards</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">The Connoisseurs Club</h2>
          <p className="text-xs sm:text-sm text-white/60">Every dinner at Flavoro accumulates points toward elevated dining privileges.</p>
        </div>

        {/* Tier Selector Buttons */}
        <div className="flex items-center justify-center gap-3 max-w-md mx-auto mb-10">
          <button
            onClick={() => {
              sound.playPop();
              setActiveTier('silver');
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTier === 'silver' ? 'bg-white text-black shadow-lg' : 'bg-white/[0.04] text-white/60 hover:text-white'
            }`}
          >
            Silver Tier
          </button>
          <button
            onClick={() => {
              sound.playPop();
              setActiveTier('gold');
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTier === 'gold' ? 'bg-[#FF5500] text-black shadow-lg shadow-[#FF5500]/20' : 'bg-white/[0.04] text-white/60 hover:text-white'
            }`}
          >
            Gold Tier
          </button>
          <button
            onClick={() => {
              sound.playPop();
              setActiveTier('black');
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTier === 'black' ? 'bg-gradient-to-r from-amber-200 to-yellow-500 text-black shadow-lg' : 'bg-white/[0.04] text-white/60 hover:text-white'
            }`}
          >
            Black Diamond
          </button>
        </div>

        {/* Active Tier Display */}
        <div className="max-w-3xl mx-auto bg-[#120F0D] border border-white/10 rounded-3xl p-8 sm:p-12 relative shadow-2xl">
          {activeTier === 'silver' && (
            <div className="space-y-4">
              <span className="text-xs text-white/50 uppercase tracking-widest font-mono">0 – 500 Dining Points</span>
              <h3 className="text-2xl font-serif font-bold text-white">Silver Privileges</h3>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                Welcome tier for every registered guest. Earn 1 point per $1 spent, complimentary birthday dessert, and priority weekday reservation access.
              </p>
            </div>
          )}

          {activeTier === 'gold' && (
            <div className="space-y-4">
              <span className="text-xs text-[#FF5500] uppercase tracking-widest font-mono">500 – 1,500 Dining Points</span>
              <h3 className="text-2xl font-serif font-bold text-white">Gold Connoisseur Privileges</h3>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                Earn 1.5x points per $1 spent, complimentary welcome glass of artisanal citrus spritz on every visit, and preferred weekend booth seating.
              </p>
            </div>
          )}

          {activeTier === 'black' && (
            <div className="space-y-4">
              <span className="text-xs text-yellow-400 uppercase tracking-widest font-mono">1,500+ Dining Points</span>
              <h3 className="text-2xl font-serif font-bold text-white">Black Diamond Elite Privileges</h3>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                Guaranteed table reservations at any hour, invitation to seasonal menu previews with Executive Chef Matteo Moretti, zero corkage fees, and personal concierge hotline.
              </p>
            </div>
          )}

          <div className="pt-6 border-t border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-white/50">Membership is complimentary upon table booking.</span>
            <button
              onClick={() => {
                sound.playPop();
                if (onOpenBooking) onOpenBooking();
              }}
              className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-[#FF5500] transition-all"
            >
              Join VIP Club
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
