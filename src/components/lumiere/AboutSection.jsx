import React from 'react';
import { ShieldCheck, Sparkles, HeartHandshake, Heart } from 'lucide-react';
import { lumiereData } from '../../data/restaurantData';

export default function AboutSection() {
  const iconMap = {
    ShieldCheck: ShieldCheck,
    Sparkles: Sparkles,
    HeartHandshake: HeartHandshake,
    Heart: Heart
  };

  return (
    <section id="about" className="py-16 md:py-24 bg-[#0a0a0d] border-t border-white/5 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: About Us Story & Ambience (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-[10px] font-bold tracking-[0.25em] text-red-500 uppercase bg-red-950/50 border border-red-500/20 px-2.5 py-1 rounded">
                {lumiereData.about.tag}
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white uppercase mt-3 font-serif">
                MADE WITH PASSION,{' '}
                <span className="text-amber-400">SERVED WITH LOVE.</span>
              </h2>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed max-w-xl">
              {lumiereData.about.description} Every recipe begins with dawn-harvested herbs, slow-simmered sauces, and dough perfected over generations of artisanal Italian baking.
            </p>

            <div className="flex items-center gap-3">
              <span className="font-script text-2xl md:text-3xl text-amber-400">
                {lumiereData.about.signature}
              </span>
              <span className="text-xs text-gray-500 font-medium tracking-wider">
                — Head Executive Chef & Culinary Team
              </span>
            </div>

            {/* Restaurant Interior Ambiance Image with Neon Pizza Sign */}
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl group max-w-xl">
              <img
                src={lumiereData.about.image}
                alt="Lumière Restaurant Ambiance"
                className="w-full h-56 sm:h-64 object-cover transform group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

              {/* Glowing Neon PIZZA Sign Graphic */}
              <div className="absolute bottom-4 left-6 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-lg border border-red-500/40">
                <span className="font-extrabold text-red-500 tracking-[0.25em] text-sm uppercase drop-shadow-[0_0_10px_rgba(239,68,68,0.9)]">
                  LUMIÈRE PIZZA LOUNGE
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Why Choose Us 4 Cards (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase font-serif">
                WHY CHOOSE <span className="text-amber-400">US?</span>
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                The four pillars of excellence behind our kitchen and guest experience.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {lumiereData.about.whyChooseUs.map((item, index) => {
                const IconComp = iconMap[item.icon] || Sparkles;
                return (
                  <div
                    key={index}
                    className="bg-[#121217] rounded-xl border border-white/5 hover:border-amber-500/30 p-4 transition-all hover:-translate-y-1 group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-red-950/50 border border-red-500/20 text-red-500 flex items-center justify-center mb-3 group-hover:text-amber-400 group-hover:border-amber-500/40 group-hover:scale-110 transition-all">
                      <IconComp size={18} />
                    </div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider group-hover:text-amber-400 transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-gray-400 mt-1 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Quick RSVP CTA box */}
            <div className="bg-gradient-to-r from-red-950/40 to-amber-950/30 p-4 rounded-xl border border-amber-500/20 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Experience it yourself tonight</p>
                <p className="text-[10px] text-gray-400">Tables fill quickly on weekends</p>
              </div>
              <a
                href="#reservations"
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black text-xs font-black uppercase rounded-lg shadow transition-all cursor-pointer"
              >
                Book RSVP
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
