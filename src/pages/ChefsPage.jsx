import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Award, Star, Flame, Sparkles, ChefHat, Clock, Calendar, ArrowRight, HeartHandshake } from 'lucide-react';
import { sound } from '../utils/audio';

export default function ChefsPage({ onOpenBooking, onNavigateHome, onAddToCart, cms }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const pg = cms?.pages?.chefsPage || {};

  const specialistBrigade = Array.isArray(pg.team) ? pg.team : [
    {
      name: 'Isabella Rossi',
      role: 'Head of Artisan Patisserie & Sourdough',
      heritage: 'Florence, Italy',
      experience: '14 Years in Fine Dining',
      bio: 'Pioneered our 48-hour cold fermentation process, combining heirloom Italian flour with slow lactic acid culture for incomparably light honeycomb crusts.',
      signature: 'Sourdough Bomboloni al Pistacchio',
      signaturePrice: '$14',
      image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Tariq Al-Mansoor',
      role: 'Master of Charcoal Embers & Heritage Grills',
      heritage: 'Beirut & Multan',
      experience: '18 Years Smoke & Flame Craft',
      bio: 'Master of live-fire temperature control. Crafts our signature dry-aged ribeye and herb-smoked lamb ribs over indigenous Multani acacia and aged oak wood.',
      signature: 'Smoked Prime Ribeye with Bone Marrow Glaze',
      signaturePrice: '$38',
      image: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Marco Vieri',
      role: 'Head Sommelier & Mixology Director',
      heritage: 'Milan, Italy',
      experience: '12 Years Cellar & Infusion Master',
      bio: 'Curates our non-alcoholic fermented botanicals, barrel-rested shrubs, and sparkling fruit infusions designed to harmonize with the intense wood-fired grill notes.',
      signature: 'Smoked Blood Orange Botanical Elixir',
      signaturePrice: '$12',
      image: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=600&q=80',
    },
  ];

  return (
    <div className="min-h-screen bg-[#070504] text-white selection:bg-[#FF5500] selection:text-black pt-28 pb-24">
      {/* 1. Page Hero Banner */}
      <section className="relative px-6 py-12 md:py-16 text-center overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,85,0,0.15)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070504]/50 via-transparent to-[#070504] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 space-y-4">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">
            <span className="w-8 h-px bg-[#FF5500]/40" />
            <span>{pg.heroBadge || 'The Culinary Brigade'}</span>
            <span className="w-8 h-px bg-[#FF5500]/40" />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white">
            {pg.heroTitle || 'Meet the Artisans of Flame & Flavor'}
          </h1>

          <p className="text-sm md:text-base text-white/70 max-w-2xl mx-auto font-light leading-relaxed">
            {pg.heroSubtitle || 'Our kitchen is led by masters who view cooking not as an industry, but as an ancient art form of wood, fire, patience, and unyielding discipline.'}
          </p>

          {/* Breadcrumb Navigation */}
          <div className="flex items-center justify-center gap-2 text-xs text-white/40 pt-2 font-mono">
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
            <span className="text-[#FF5500]">Master Chefs</span>
          </div>

          {/* Accolade Strip */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-6">
            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 px-4 py-2 rounded-full text-xs text-white/80">
              <Award className="w-4 h-4 text-[#FF5500]" />
              <span>Michelin Guild Trained</span>
            </div>
            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 px-4 py-2 rounded-full text-xs text-white/80">
              <Star className="w-4 h-4 text-[#FF5500]" />
              <span>Best Wood-Fired Kitchen 2025</span>
            </div>
            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 px-4 py-2 rounded-full text-xs text-white/80">
              <Flame className="w-4 h-4 text-[#FF5500]" />
              <span>48-Hour Heritage Fermentation</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Executive Chef Profile — Matteo Moretti */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center bg-[#120F0D] border border-white/[0.08] rounded-3xl p-8 md:p-14 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(ellipse_at_top_right,rgba(255,85,0,0.12)_0%,transparent_70%)] pointer-events-none" />

          {/* Chef Portrait */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border-2 border-[#FF5500]/30 shadow-2xl aspect-[4/5] bg-black">
              <img
                src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=80"
                alt="Executive Chef Matteo Moretti"
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
              
              <div className="absolute bottom-5 left-5 right-5 text-center bg-black/60 backdrop-blur-md py-3 px-4 rounded-xl border border-white/10">
                <p className="font-serif font-bold text-lg text-white">Chef Matteo Moretti</p>
                <p className="text-xs text-[#FF5500] uppercase tracking-wider font-semibold">Founder & Executive Culinary Director</p>
              </div>
            </div>
          </div>

          {/* Chef Story & Philosophy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-xs font-semibold tracking-wider uppercase border border-[#FF5500]/20">
              <ChefHat className="w-3.5 h-3.5" />
              <span>The Culinary Visionary</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white leading-tight">
              "Fire is not merely a heat source. It is the fifth ingredient."
            </h2>

            <p className="text-sm md:text-base text-white/70 leading-relaxed font-light">
              Born in Naples and trained under legendary hearth masters across Lombardy and Provence, Chef Matteo spent over twenty years refining the delicate balance between ancient wood-smoke and contemporary gastronomic technique.
            </p>

            <p className="text-sm md:text-base text-white/70 leading-relaxed font-light">
              In 2026, he anchored Flavoro in Multan, combining pure San Marzano tomatoes, Sicilian cold-pressed olive oils, and local organic Punjab heritage grain flours into an unforgettable dining experience.
            </p>

            {/* Signature Dish Highlight */}
            <div className="bg-black/40 border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-[#FF5500] uppercase tracking-wider font-bold">Matteo's Iconic Masterpiece</span>
                <p className="font-serif font-bold text-base text-white mt-0.5">Truffle Wild Funghi Sourdough Pizza</p>
                <p className="text-xs text-white/50">Fior di latte, Alba white truffle oil, slow-roasted wild chanterelles.</p>
              </div>
              <button
                onClick={() => {
                  sound.playPop();
                  if (onAddToCart) {
                    onAddToCart({
                      id: 'pizza-truffle-funghi',
                      name: 'Truffle & Wild Funghi Pizza',
                      price: 22,
                      priceDisplay: '$22',
                      img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
                    });
                  }
                }}
                className="shrink-0 px-4 py-2.5 rounded-xl bg-[#FF5500] text-black font-bold text-xs uppercase tracking-wider hover:bg-[#FFA000] transition-all"
              >
                Order Signature ($22)
              </button>
            </div>

            <div className="pt-2 flex flex-wrap gap-4">
              <button
                onClick={() => {
                  sound.playPop();
                  if (onOpenBooking) onOpenBooking();
                }}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all shadow-lg shadow-[#FF5500]/20 flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Matteo's Tasting Table</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. The Specialist Brigade Profiles (3-Column Grid) */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-12">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">Specialist Masters</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">The Masters of Each Discipline</h2>
          <p className="text-xs sm:text-sm text-white/60">Every corner of the Flavoro kitchen is led by a world-class artisan dedicated to their single medium.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {specialistBrigade.map((member) => (
            <div
              key={member.name}
              className="group bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/40 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl flex flex-col justify-between"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-black">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#120F0D] via-transparent to-transparent pointer-events-none" />
                
                <div className="absolute top-4 left-4 bg-black/75 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-[10px] font-semibold text-[#FF5500]">
                  {member.heritage}
                </div>
              </div>

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif font-bold text-xl text-white group-hover:text-[#FF5500] transition-colors">
                    {member.name}
                  </h3>
                  <p className="text-xs text-[#FF5500] font-medium mt-0.5">{member.role}</p>
                  <p className="text-[11px] text-white/40 mt-1 font-mono">{member.experience}</p>
                  
                  <p className="text-xs text-white/65 mt-3 leading-relaxed">
                    {member.bio}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.06] bg-black/20 -mx-6 -mb-6 p-6">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-white/40 uppercase tracking-wider block">Specialty Creation</span>
                      <span className="font-semibold text-white/90">{member.signature}</span>
                    </div>
                    <span className="font-mono font-bold text-[#FF5500] text-sm">{member.signaturePrice}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Chef's Private Counter / 8-Seat Experience CTA */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 mt-16">
        <div className="bg-gradient-to-r from-[#20140D] via-[#150F0B] to-[#20140D] border border-[#FF5500]/40 rounded-3xl p-8 md:p-14 text-center relative overflow-hidden shadow-2xl">
          <div className="max-w-2xl mx-auto relative z-10 space-y-4">
            <span className="px-3.5 py-1.5 rounded-full bg-[#FF5500]/20 text-[#FF5500] text-xs font-bold uppercase tracking-wider border border-[#FF5500]/30">
              Exclusive Dining Experience
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-white">
              The 8-Seat Chef's Counter
            </h2>

            <p className="text-sm text-white/70 leading-relaxed font-light">
              Sit directly before the wood-fired hearth and watch the brigade prepare a customized 7-course tasting feast tailored to your party. Limited to 8 guests per evening.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => {
                  sound.playPop();
                  if (onOpenBooking) onOpenBooking();
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all shadow-xl shadow-[#FF5500]/20"
              >
                Inquire Chef's Counter
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
