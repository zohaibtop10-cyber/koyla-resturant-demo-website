import React from 'react';
import { motion } from 'framer-motion';
import { 
  Smartphone, 
  CalendarCheck, 
  Clock, 
  MapPin, 
  Sparkles, 
  ChefHat, 
  ArrowRight 
} from 'lucide-react';
import { sound } from '../../utils/audio';

// 6 Service feature items
const SERVICES = [
  {
    id: 'ordering',
    icon: Smartphone,
    title: 'Online Ordering',
    desc: 'Seamless contactless ordering to your doorstep.',
  },
  {
    id: 'reservation',
    icon: CalendarCheck,
    title: 'Pre-Reservation',
    desc: 'Instant VIP table reservations without waiting.',
  },
  {
    id: 'service',
    icon: Clock,
    title: '24/7 Service',
    desc: 'Round-the-clock wood-fired cravings fulfilled.',
  },
  {
    id: 'dining-space',
    icon: MapPin,
    title: 'Curated Dining Space',
    desc: 'Intimate ambiance with private dining alcoves.',
  },
  {
    id: 'clean-kitchen',
    icon: Sparkles,
    title: 'Spotless Kitchen',
    desc: '5-star hygiene & open-flame artisanal prep.',
  },
  {
    id: 'master-chefs',
    icon: ChefHat,
    title: 'Master Chefs',
    desc: 'Michelin-pedigree culinary artists at the pass.',
  },
];

// Playful Minimal Gold Cloche Doodle SVG
function SteamingClocheDoodle({ className = "w-9 h-9" }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Cloche Dome & Handle */}
      <path d="M7 32 H37" stroke="#F8B12C" />
      <path d="M9 32 C9 19 35 19 35 32" stroke="#FF5500" />
      <circle cx="22" cy="18" r="2.2" fill="#F8B12C" stroke="none" />
      
      {/* Playful Rising Steam Wisps */}
      <path d="M17 12 C16 9, 18 7, 17 4" stroke="#F8B12C" strokeWidth="1.5" strokeDasharray="1.5 2" />
      <path d="M22 13 C21 10, 23 8, 22 5" stroke="#FF5500" strokeWidth="1.5" />
      <path d="M27 12 C26 9, 28 7, 27 4" stroke="#F8B12C" strokeWidth="1.5" strokeDasharray="1.5 2" />

      {/* Decorative Sparkle */}
      <path d="M37 10 L38.5 13 L41.5 14.5 L38.5 16 L37 19 L35.5 16 L32.5 14.5 L35.5 13 Z" fill="#F8B12C" stroke="none" />
    </svg>
  );
}

export default function ChefsServiceSection({ onOpenBooking }) {
  const handleBooking = () => {
    sound.playPop();
    if (onOpenBooking) {
      onOpenBooking();
    }
  };

  return (
    <section 
      id="chef" 
      className="relative bg-[#070504] py-20 lg:py-28 px-4 md:px-8 text-white overflow-hidden scroll-mt-24 border-t border-white/[0.06]"
    >
      {/* Ambient Flame Radial Backlight */}
      <div className="absolute top-1/2 left-10 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(255,85,0,0.07)_0%,transparent_70%)] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(248,177,44,0.05)_0%,transparent_70%)] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* =======================================================================
              LEFT COLUMN — CIRCULAR FEAST COLLAGE & POP-OUT CHEF
          ======================================================================= */}
          <div className="lg:col-span-6 relative flex justify-center items-end pt-16 sm:pt-20">
            
            {/* 1. Ambient Backlight Glow (z-0) */}
            <div className="w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] md:w-[460px] md:h-[460px] rounded-full bg-[radial-gradient(circle,rgba(255,85,0,0.24)_0%,transparent_70%)] blur-2xl absolute -bottom-6 pointer-events-none z-0" />

            {/* 2. Circular Overhead Feast Backdrop Container (z-10) */}
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[290px] h-[290px] sm:w-[370px] sm:h-[370px] md:w-[420px] md:h-[420px] rounded-full"
            >
              {/* Outer Decorative Rotating Dashed Gold Accent Ring */}
              <div className="absolute -inset-[3.5%] w-[107%] h-[107%] rounded-full border border-dashed border-[#F8B12C]/30 pointer-events-none animate-[spin_80s_linear_infinite]" />

              {/* Inner Clipped Circle */}
              <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-[#FF5500]/40 shadow-[0_25px_65px_rgba(0,0,0,0.85)]">
                {/* Rich Top-Down Spread of Signature Dishes */}
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=85"
                  alt="Culinary Feast Spread"
                  className="w-full h-full object-cover filter brightness-90 contrast-105 scale-105"
                  loading="lazy"
                />
                
                {/* Dark Inner Vignette so the Chef pops crisply in front */}
                <div className="absolute inset-0 rounded-full shadow-[inset_0_0_60px_rgba(7,5,4,0.75)] pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070504]/70 via-transparent to-[#070504]/30 pointer-events-none" />
              </div>

              {/* 3. Pop-Out Chef Portrait (z-20) */}
              <motion.img
                initial={{ y: 28, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                src="/images/flavoro_chef_popout.png"
                alt="Flavoro Head Chef"
                className="absolute -top-16 sm:-top-20 md:-top-24 inset-x-0 mx-auto w-[86%] sm:w-[84%] md:w-[82%] max-w-none object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.9)] z-20 pointer-events-none"
              />

              {/* 4. Critical Dark-Theme Bottom Feathering Mask (z-30) */}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070504] via-[#070504]/85 to-transparent z-30 pointer-events-none rounded-b-full" />

              {/* 5. Floating Culinary Micro-Badge (z-30) */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="absolute -bottom-2 -right-2 sm:bottom-4 sm:right-0 z-30 bg-[#120F0D]/90 backdrop-blur-md border border-[#FF5500]/40 rounded-full px-4 py-1.5 shadow-[0_10px_25px_rgba(0,0,0,0.8)] flex items-center gap-2"
              >
                <span className="text-[#F8B12C] text-sm">★</span>
                <span className="text-xs font-sans font-bold text-white tracking-wide">
                  15+ Years <span className="text-[#FF5500]">Culinary Mastery</span>
                </span>
              </motion.div>
            </motion.div>

          </div>

          {/* =======================================================================
              RIGHT COLUMN — EDITORIAL STORY & 2×3 FEATURE GRID
          ======================================================================= */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Script Eyebrow */}
            <div className="inline-flex items-center gap-2">
              <span className="w-8 h-px bg-gradient-to-r from-transparent to-[#F8B12C]" />
              <span className="font-script text-[#F8B12C] text-xl md:text-2xl">
                Meet Our Culinary Masters
              </span>
              <span className="w-8 h-px bg-gradient-to-l from-transparent to-[#F8B12C]" />
            </div>

            {/* Headline + Playful Floating Cloche Doodle */}
            <div className="relative">
              <h2 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl leading-[1.14] tracking-tight text-white">
                We Are More Than <br />
                <span className="text-[#FF5500]">Multiple Service</span>
              </h2>

              {/* Minimal Warm-Gold Cloche Doodle perched above headline */}
              <div className="absolute -top-6 right-0 sm:right-16 text-[#F8B12C] animate-pulse">
                <SteamingClocheDoodle />
              </div>
            </div>

            {/* Refined Flavoro Description */}
            <p className="text-[#D4CFC9] text-sm md:text-base leading-relaxed max-w-xl font-sans">
              From hand-tossed wood-fired classics to private celebrations, our chefs blend time-honored culinary craft with seamless modern hospitality—ensuring every plate arrives fresh, aromatic, and unforgettable.
            </p>

            {/* 2×3 Service Feature Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {SERVICES.map((service, idx) => {
                const IconComponent = service.icon;
                return (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.06 * idx, duration: 0.4 }}
                    className="group flex items-center gap-3.5 p-3 rounded-xl bg-[#120F0D]/75 border border-white/[0.07] hover:border-[#FF5500]/45 hover:bg-[#1B1613] transition-all duration-300 shadow-sm"
                  >
                    {/* Dark Rounded Icon Chip */}
                    <div className="w-10 h-10 rounded-lg bg-[#FF5500]/12 border border-[#FF5500]/25 text-[#FF5500] flex items-center justify-center shrink-0 group-hover:bg-[#FF5500] group-hover:text-black transition-colors duration-300 shadow-sm">
                      <IconComponent className="w-5 h-5 stroke-[2]" />
                    </div>

                    {/* Title & Micro Desc */}
                    <div className="min-w-0">
                      <h4 className="font-sans font-semibold text-sm text-white group-hover:text-[#F8B12C] transition-colors truncate">
                        {service.title}
                      </h4>
                      <p className="font-sans text-[11px] text-[#9A928A] truncate">
                        {service.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Primary CTA Row */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                onClick={handleBooking}
                className="bg-gradient-to-r from-[#FF5500] to-[#E64A00] hover:from-[#FF9D3B] hover:to-[#FF5500] text-black font-sans font-bold text-sm px-8 py-3.5 rounded-full shadow-[0_8px_26px_rgba(255,85,0,0.35)] inline-flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span>Reserve Your Table</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              <div className="flex items-center gap-2 text-xs text-[#9A928A] font-sans">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Private dining & table bookings open daily</span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
