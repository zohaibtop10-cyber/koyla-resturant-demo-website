import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Award, Compass, ArrowRight, ShieldCheck, HeartHandshake, Users, Flame, Star, Quote, Calendar, CheckCircle2 } from 'lucide-react';
import ChefsServiceSection from '../components/flavoro/ChefsServiceSection';
import ReservationBanner from '../components/lumiere/ReservationBanner';
import { sound } from '../utils/audio';

export default function AboutPage({ onOpenBooking, onNavigateHome, onNavigateChefs, cms }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const pg = cms?.pages?.aboutPage || {};
  const founders = Array.isArray(pg.founders) ? pg.founders.map((f) => ({
    ...f,
    image: f.img || f.image,
    origin: f.origin || 'Multan',
    quote: f.quote || f.bio,
  })) : [
    {
      name: 'Chef Matteo Moretti',
      role: 'Co-Founder & Executive Culinary Director',
      origin: 'Naples, Italy',
      image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=80',
      bio: 'Raised in the shadow of Mount Vesuvius, Matteo apprenticed under legendary pizzaiolos in Campania before dedicating his life to hearth science and sourdough bio-fermentation. He personally built our 800°F stone oven.',
      quote: 'Fire is living energy. Treat it with discipline, and it elevates simple flour and water into pure poetry.',
    },
    {
      name: 'Elena Vance Moretti',
      role: 'Co-Founder & Managing Director of Hospitality',
      origin: 'Milan & Multan',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80',
      bio: 'With an architectural background in Milanese interior aesthetics and deep familial roots in Punjab, Elena envisioned a dining sanctuary where ancient stone textures meet warm, sensory-rich guest care.',
      quote: 'Exceptional hospitality is felt before the first bite. It begins the moment you step through our heavy oak doors.',
    },
  ];

  const facultyMembers = [
    {
      name: 'Isabella Rossi',
      title: 'Head of Patisserie & Fermentation Faculty',
      accreditation: 'Accademia Maestri Pasticceri Italiani',
      focus: '48-Hour Cold Sourdough & Heirloom Pastries',
      image: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Tariq Al-Mansoor',
      title: 'Master of Live-Fire & Charcuterie Faculty',
      accreditation: 'World Barbecue Guild Grandmaster',
      focus: 'Acacia Charcoal Temperature Physics & 45-Day Aging',
      image: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Marco Vieri',
      title: 'Chief Sommelier & Botanical Mixology Director',
      accreditation: 'Court of Master Sommeliers (Advanced)',
      focus: 'Cold-Pressed Shrubs & Gastronomic Food Pairings',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Sofia Al-Rashid',
      title: 'Maitre D’ & Guest Experience Director',
      accreditation: 'Les Clefs d’Or International Member',
      focus: 'Private Salon Protocol & Bespoke Event Curation',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    },
  ];

  return (
    <div className="bg-[#070504] text-white min-h-screen selection:bg-[#FF5500] selection:text-black pt-28 pb-24">
      
      {/* 1. Page Hero Banner */}
      <section className="relative px-6 py-14 md:py-20 text-center overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,85,0,0.15)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070504]/50 via-transparent to-[#070504] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 space-y-4">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">
            <span className="w-8 h-px bg-[#FF5500]/40" />
            <span>{pg.heroBadge || 'Our Heritage & Vision'}</span>
            <span className="w-8 h-px bg-[#FF5500]/40" />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white leading-tight">
            {pg.heroTitle || 'A Story of Passion, Flame & Perfection'}
          </h1>

          <p className="text-sm md:text-base text-white/70 max-w-2xl mx-auto font-light leading-relaxed">
            {pg.heroSubtitle || 'Founded in 2011, Flavoro is the manifestation of a lifelong obsession: elevating wood-fired cooking from rustic necessity to fine-dining culinary art.'}
          </p>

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
            <span className="text-[#FF5500]">About Us</span>
          </div>
        </div>
      </section>

      {/* 2. THE FOUNDERS SECTION */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-24">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <span className="text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">The Visionaries Behind Flavoro</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">Meet Our Founders</h2>
          <p className="text-xs sm:text-sm text-white/60">Two passionate minds uniting traditional Italian fire craft with timeless Eastern warmth.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {founders.map((founder, idx) => (
            <motion.div
              key={founder.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15, duration: 0.5 }}
              className="bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/40 rounded-3xl p-7 sm:p-9 shadow-2xl flex flex-col justify-between group transition-all duration-300"
            >
              <div className="space-y-6">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-black border border-white/10 shadow-xl">
                  <img
                    src={founder.image}
                    alt={founder.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <span className="bg-[#FF5500] text-black font-extrabold text-[10px] tracking-wider uppercase px-3 py-1 rounded-full shadow-lg">
                      {founder.origin}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-2xl text-white group-hover:text-[#FF5500] transition-colors">
                    {founder.name}
                  </h3>
                  <p className="text-xs text-[#FF5500] font-medium mt-0.5">{founder.role}</p>

                  <p className="text-xs sm:text-sm text-white/70 mt-3 leading-relaxed font-light">
                    {founder.bio}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.06] bg-black/30 -mx-7 -mb-7 sm:-mx-9 sm:-mb-9 p-6 rounded-b-3xl">
                <div className="flex items-start gap-2.5 text-xs text-white/80 italic font-serif">
                  <Quote className="w-4 h-4 text-[#FF5500] shrink-0 mt-0.5" />
                  <p>"{founder.quote}"</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. CULINARY FACULTY & LEADERSHIP TEAM */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16 border-t border-white/[0.06]">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <span className="text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">Culinary Excellence</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">Our Master Faculty & Brigade</h2>
          <p className="text-xs sm:text-sm text-white/60">Internationally accredited masters presiding over each branch of Flavoro gastronomy.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {facultyMembers.map((member, idx) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.4 }}
              className="group bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/50 rounded-3xl overflow-hidden p-4 space-y-4 transition-all duration-300 shadow-xl"
            >
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-black relative">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                
                <div className="absolute bottom-3 left-3 right-3 text-center bg-black/60 backdrop-blur-md py-1.5 px-2 rounded-lg border border-white/10">
                  <p className="text-[10px] text-[#FF5500] font-bold uppercase tracking-wider font-mono">
                    {member.accreditation}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="font-serif font-bold text-lg text-white group-hover:text-[#FF5500] transition-colors">
                  {member.name}
                </h4>
                <p className="text-xs text-white/70 font-medium">{member.title}</p>
                <p className="text-[11px] text-white/40 pt-1 leading-relaxed">
                  Focus: {member.focus}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button
            onClick={() => {
              sound.playPop();
              if (onNavigateChefs) onNavigateChefs();
            }}
            className="px-6 py-3 rounded-xl bg-white/[0.05] hover:bg-[#FF5500] hover:text-black text-white text-xs font-bold uppercase tracking-wider transition-all inline-flex items-center gap-2 border border-white/10"
          >
            <span>Explore Full Chef Profiles & Signatures</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4. 15-YEAR HERITAGE MILESTONE TIMELINE */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 py-16 border-t border-white/[0.06]">
        <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">The Journey</span>
          <h2 className="text-3xl font-serif font-bold text-white">15 Years of Culinary Dedication</h2>
        </div>

        <div className="space-y-6 relative border-l-2 border-[#FF5500]/30 ml-4 sm:ml-8 pl-6 sm:pl-8">
          {[
            { year: '2011', title: 'The First Wood-Fired Oven in Multan', desc: 'Matteo and Elena import hand-cut Biscotto di Sorrento bricks from Campania to construct the first true 800°F domed hearth in Punjab.' },
            { year: '2016', title: '48-Hour Cold Sourdough Mother', desc: 'Stabilization of the signature Flavoro sourdough mother culture, enabling incomparably digestible honeycomb crusts.' },
            { year: '2021', title: 'National Gastronomy & Michelin Acclaim', desc: 'Honored with top national culinary accolades and inducted into the international Heritage Hearth Guild.' },
            { year: '2026', title: 'The Flagship Culinary Sanctuary', desc: 'Opening our state-of-the-art dining sanctuary on Evergreen Promenade, featuring an 8-seat Chef’s Counter and cellar salon.' },
          ].map((m, idx) => (
            <div key={idx} className="relative group">
              <span className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full bg-[#FF5500] border-4 border-[#070504] shadow-md group-hover:scale-125 transition-transform" />
              <span className="font-mono text-xs font-bold text-[#FF5500]">{m.year}</span>
              <h4 className="font-serif font-bold text-lg text-white mt-0.5">{m.title}</h4>
              <p className="text-xs sm:text-sm text-white/60 mt-1 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. RESERVATION CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 mt-12">
        <div className="bg-gradient-to-r from-[#17120E] via-[#241A14] to-[#17120E] border border-[#FF5500]/40 rounded-3xl p-8 sm:p-14 text-center relative overflow-hidden shadow-2xl">
          <div className="max-w-xl mx-auto space-y-4">
            <span className="px-3 py-1 rounded-full bg-[#FF5500]/20 text-[#FF5500] text-xs font-bold uppercase tracking-wider">
              Experience the Craft
            </span>
            <h3 className="font-serif font-black text-3xl sm:text-4xl text-white">
              Reserve Your Table at the Hearth
            </h3>
            <p className="text-xs sm:text-sm text-white/70 font-light leading-relaxed">
              Join us for lunch, dinner, or an intimate Chef's Counter tasting menu. We look forward to welcoming you.
            </p>
            <div className="pt-2">
              <button
                onClick={() => {
                  sound.playChime();
                  if (onOpenBooking) onOpenBooking();
                }}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all shadow-xl shadow-[#FF5500]/20"
              >
                Book a Table Now
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
