import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Award, Heart, Sparkles, ArrowRight, Calendar, Star, ShieldCheck } from 'lucide-react';
import { sound } from '../../utils/audio';

/**
 * Symmetrical minimal vintage gold scrollwork flourish SVG
 */
function GoldScrollworkFlourish({ className = "w-12 h-5" }) {
  return (
    <svg
      viewBox="0 0 60 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M2 10 C10 3, 20 17, 30 10 C40 3, 50 17, 58 10" />
      <circle cx="30" cy="10" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="2" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="58" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <path d="M16 10 C20 6, 25 7, 30 10 C35 13, 40 14, 44 10" strokeDasharray="1.5 2" opacity="0.6" />
    </svg>
  );
}

export default function HomeAboutSection({ onNavigateAbout, onOpenBooking, cms }) {
  const aboutCfg = cms?.homeSections?.homeAbout || {};
  const accent = aboutCfg.accentColor || cms?.themeColor || '#FF5500';
  const defaultIcons = [Sparkles, Flame, ShieldCheck, Heart];

  const handleNavigate = (e) => {
    if (e) e.preventDefault();
    sound.playPop();
    if (onNavigateAbout) {
      onNavigateAbout();
    }
  };

  const handleBooking = () => {
    sound.playChime();
    if (onOpenBooking) {
      onOpenBooking();
    }
  };

  const heritagePillars = Array.isArray(aboutCfg.pillars)
    ? aboutCfg.pillars.map((p, idx) => ({
        ...p,
        icon: defaultIcons[idx % defaultIcons.length],
      }))
    : [
        {
          num: '01',
          title: '48-Hour Sourdough Fermentation',
          desc: 'Nurtured daily from natural sourdough starters. Slow cold fermentation delivers extraordinary honeycomb airiness and light digestibility.',
          icon: Sparkles,
          tag: 'Slow Ferment',
        },
        {
          num: '02',
          title: '800°F Seasoned Oak Wood Hearth',
          desc: 'Our stone ovens roar with natural oak and hickory, sealing in juices with an authentic smoky char that gas fires can never replicate.',
          icon: Flame,
          tag: 'Live Hearth',
        },
        {
          num: '03',
          title: '100% Certified Origin Ingredients',
          desc: 'Sun-ripened San Marzano D.O.P. tomatoes, aged Parmigiano-Reggiano, and cold-pressed extra virgin olive oil imported from estate orchards.',
          icon: ShieldCheck,
          tag: 'Pure Provenance',
        },
        {
          num: '04',
          title: 'Handcrafted with Uncompromising Love',
          desc: 'No factory shortcuts, no pre-mixed bases. Every pasta strand, glaze, and pizza crust is lovingly crafted by hand from scratch each morning.',
          icon: Heart,
          tag: 'Made with Love',
        },
      ];

  return (
    <section
      id="about"
      className="relative bg-[#070504] py-20 lg:py-28 px-4 sm:px-6 lg:px-8 text-white overflow-hidden scroll-mt-20 select-none"
    >
      {/* Background Warm Ambient Vignettes */}
      <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(255,85,0,0.08)_0%,transparent_70%)] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(248,177,44,0.06)_0%,transparent_70%)] pointer-events-none -z-10" />

      {/* Decorative Top Hairline Arc */}
      <div className="max-w-6xl mx-auto h-px bg-gradient-to-r from-transparent via-[#FFA000]/35 to-transparent mb-16" />

      <div className="max-w-7xl mx-auto">
        
        {/* =========================================================================
            1. SECTION HEADER (Classic Flavoro Warm Obsidian & Golden Amber Theme)
        ========================================================================= */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20 relative">
          {/* Eyebrow with Symmetrical Gold Scrollwork Flourishes */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 mb-3">
            <GoldScrollworkFlourish className="text-[#FFA000]/80 w-10 sm:w-14 h-4 sm:h-5 shrink-0" />
            
            <span className="font-script text-[#FFA000] text-2xl sm:text-3xl md:text-[32px] tracking-wide drop-shadow-[0_2px_12px_rgba(255,164,56,0.35)]">
              {aboutCfg.badgeText || '~ Our Heritage & Passion ~'}
            </span>

            <GoldScrollworkFlourish className="text-[#FFA000]/80 w-10 sm:w-14 h-4 sm:h-5 shrink-0 transform scale-x-[-1]" />
          </div>

          {/* Editorial Display Heading */}
          <h2 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[54px] text-white tracking-tight leading-[1.12]">
            {aboutCfg.heading || 'Where Time-Honored Fire Meets Flavors & Memories'}
          </h2>

          {/* Subtitle flanked by subtle gold rules */}
          <div className="flex items-center justify-center gap-3 mt-4">
            <span className="w-8 sm:w-12 h-px bg-[#FFA000]/40" />
            <p className="text-xs sm:text-sm md:text-base text-[#D4CFC9] font-sans font-light max-w-xl leading-relaxed">
              {aboutCfg.description || 'Founded on the belief that extraordinary dining stems from wood-fired passion, artisanal integrity, and unforgettable moments shared around the table.'}
            </p>
            <span className="w-8 sm:w-12 h-px bg-[#FFA000]/40" />
          </div>
        </div>

        {/* =========================================================================
            2. EDITORIAL 2-COLUMN SPLIT: THE VISUAL MASTERPIECE + THE 4 PILLARS
        ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

          {/* -----------------------------------------------------------------------
              LEFT COLUMN (6 Cols): LAYERED PHOTOGRAPHIC MASTERPIECE & CHEF QUOTE
          ----------------------------------------------------------------------- */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="lg:col-span-6 relative"
          >
            {/* Ambient Radial Spotlight behind image */}
            <div className="absolute -inset-4 bg-gradient-to-tr from-[#FF5500]/20 via-transparent to-[#FFA000]/10 rounded-[36px] blur-2xl pointer-events-none" />

            {/* Main Primary Image Container */}
            <div className="relative rounded-3xl overflow-hidden border-2 border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.9)] group">
              <img
                src={aboutCfg.imageUrl || 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=85'}
                alt="Flavoro Master Chef Crafting Artisanal Dishes"
                className="w-full h-[420px] sm:h-[480px] object-cover filter brightness-[0.95] contrast-[1.05] group-hover:scale-105 transition-transform duration-700 ease-out"
              />

              {/* Gradient Vignettes */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#070504] via-[#070504]/30 to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#070504]/50 via-transparent to-transparent pointer-events-none" />

              {/* Floating Top Heritage Seal */}
              <div className="absolute top-5 left-5 z-20 bg-[#0E0A08]/90 backdrop-blur-md border border-[#FFA000]/40 px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
                <span style={{ backgroundColor: accent }} className="w-2 h-2 rounded-full animate-ping" />
                <span className="font-serif text-[11px] font-bold text-white tracking-wider uppercase">
                  {aboutCfg.sealText || 'EST. 2011 • 15 Years of Craft'}
                </span>
              </div>
            </div>

            {/* Overlapping Floating Quote Card (Bottom Right of Image) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative -mt-16 sm:-mt-20 ml-6 sm:ml-12 mr-2 bg-[#120D0A]/95 backdrop-blur-xl border border-[#FFA000]/40 p-5 sm:p-6 rounded-2xl shadow-[0_20px_45px_rgba(0,0,0,0.85)] z-20"
            >
              <div className="flex items-start gap-3">
                <span className="text-[#FFA000] text-3xl font-serif leading-none select-none">“</span>
                <div>
                  <p className="font-serif italic text-sm sm:text-base text-white/95 leading-relaxed">
                    {aboutCfg.quoteText || 'Cooking is not a formula — it is an act of love, natural flame, and unyielding reverence for every ingredient that enters our kitchen.'}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-script text-[#FFA000] text-lg sm:text-xl block leading-tight">
                        {aboutCfg.quoteAuthor || 'Matteo Moretti'}
                      </span>
                      <span className="font-sans text-[10px] sm:text-[11px] uppercase tracking-wider text-[#9E968E] font-semibold">
                        {aboutCfg.quoteRole || 'Executive Culinary Director'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[#FFA000]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#FFA000]" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* -----------------------------------------------------------------------
              RIGHT COLUMN (6 Cols): THE 4 CORE HERITAGE PILLARS
          ----------------------------------------------------------------------- */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5">
            {heritagePillars.map((pillar, idx) => {
              const IconComponent = pillar.icon;
              return (
                <motion.div
                  key={pillar.num}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="group bg-[#110D0A] hover:bg-[#181310] border border-white/10 hover:border-[#FF5500]/50 rounded-2xl p-5 sm:p-6 transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.6)] hover:shadow-[0_15px_35px_rgba(255,85,0,0.18)] hover:-translate-x-1"
                >
                  <div className="flex items-start gap-4">
                    {/* Glowing Number + Icon Badge */}
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF5500]/20 to-[#FFA000]/10 border border-[#FF5500]/35 flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:border-[#FF5500] transition-all">
                      <IconComponent className="w-5 h-5 text-[#FFA000] group-hover:text-[#FF5500] transition-colors" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-serif font-bold text-lg sm:text-xl text-white group-hover:text-[#FFA000] transition-colors">
                          {pillar.title}
                        </h4>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/[0.05] text-[#FFA000] shrink-0 border border-white/[0.08]">
                          {pillar.tag}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#C4BCB4] font-sans font-light mt-1.5 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Action Buttons Row */}
            <div className="pt-4 flex items-center gap-3 sm:gap-4 flex-wrap">
              <button
                onClick={handleNavigate}
                style={{ background: `linear-gradient(to right, ${accent}, #E64A00)` }}
                className="group text-black font-sans font-bold text-xs sm:text-sm px-6 py-3.5 rounded-full shadow-[0_4px_20px_rgba(255,85,0,0.4)] hover:shadow-[0_6px_30px_rgba(255,85,0,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
              >
                <span>{aboutCfg.primaryBtnText || 'Discover Our Full Story'}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5] group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={handleBooking}
                className="border border-white/25 hover:border-[#FFA000] bg-white/[0.03] hover:bg-white/[0.08] text-white hover:text-[#FFA000] font-sans font-semibold text-xs sm:text-sm px-6 py-3.5 rounded-full transition-all cursor-pointer flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-[#FFA000]" />
                <span>{aboutCfg.secondaryBtnText || 'Reserve a Dining Table'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* =========================================================================
            3. MILESTONES & REPUTATION STRIP (4 Frosted Statistical Highlights)
        ========================================================================= */}
        <div className="mt-16 sm:mt-20 pt-10 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          
          {/* Stat 1 */}
          <div className="bg-[#110D0A]/90 border border-white/10 rounded-2xl p-5 text-center group hover:border-[#FFA000]/40 transition-all">
            <span className="font-serif font-black text-3xl sm:text-4xl text-[#FFA000] drop-shadow-[0_2px_12px_rgba(255,164,56,0.3)] block">
              15+
            </span>
            <span className="text-xs sm:text-sm font-bold text-white mt-1 block">
              Years of Heritage Craft
            </span>
            <span className="text-[11px] text-[#9A928A] mt-0.5 block">
              Established 2011
            </span>
          </div>

          {/* Stat 2 */}
          <div className="bg-[#110D0A]/90 border border-white/10 rounded-2xl p-5 text-center group hover:border-[#FF5500]/40 transition-all">
            <span className="font-serif font-black text-3xl sm:text-4xl text-white drop-shadow block">
              250k+
            </span>
            <span className="text-xs sm:text-sm font-bold text-white mt-1 block">
              Memorable Meals Served
            </span>
            <span className="text-[11px] text-[#9A928A] mt-0.5 block">
              Loved by generation of diners
            </span>
          </div>

          {/* Stat 3 */}
          <div className="bg-[#110D0A]/90 border border-white/10 rounded-2xl p-5 text-center group hover:border-[#FFA000]/40 transition-all">
            <span className="font-serif font-black text-3xl sm:text-4xl text-[#FFA000] drop-shadow-[0_2px_12px_rgba(255,164,56,0.3)] block">
              100%
            </span>
            <span className="text-xs sm:text-sm font-bold text-white mt-1 block">
              Fresh Scratch Preparation
            </span>
            <span className="text-[11px] text-[#9A928A] mt-0.5 block">
              Zero artificial shortcuts
            </span>
          </div>

          {/* Stat 4 */}
          <div className="bg-[#110D0A]/90 border border-white/10 rounded-2xl p-5 text-center group hover:border-[#FF5500]/40 transition-all">
            <div className="flex items-center justify-center gap-1">
              <span className="font-serif font-black text-3xl sm:text-4xl text-[#FF5500] drop-shadow-[0_2px_12px_rgba(255,85,0,0.4)]">
                4.9
              </span>
              <Star className="w-5 h-5 text-[#FFA000] fill-[#FFA000]" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-white mt-1 block">
              Guest Acclaim
            </span>
            <span className="text-[11px] text-[#9A928A] mt-0.5 block">
              Over 3,200+ verified reviews
            </span>
          </div>

        </div>

      </div>

      {/* Decorative Bottom Hairline Arc */}
      <div className="max-w-6xl mx-auto h-px bg-gradient-to-r from-transparent via-[#FFA000]/35 to-transparent mt-20" />
    </section>
  );
}
