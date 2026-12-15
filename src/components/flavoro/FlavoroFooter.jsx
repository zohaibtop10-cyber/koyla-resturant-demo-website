import React, { useState } from 'react';
import { Phone, Mail, MapPin, ArrowRight, Check, Heart, Clock, Calendar, Sparkles, Star, ShieldCheck } from 'lucide-react';
import FlavoroLogo from './FlavoroLogo';
import { InstagramIcon, FacebookIcon, YoutubeIcon, TwitterIcon, LinkedinIcon } from '../SocialIcons';
import { sound } from '../../utils/audio';

export default function FlavoroFooter({ onOpenInfo, onNavigate, onOpenBooking, cms }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    sound.playChime();
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
      setSubscribed(false);
    }, 3500);
  };

  const handleLink = (path, hash = '') => {
    sound.playPop();
    if (onNavigate) {
      onNavigate(path, hash);
    } else {
      if (path === '/' && hash) {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleBooking = () => {
    sound.playChime();
    if (onOpenBooking) {
      onOpenBooking();
    }
  };

  return (
    <footer id="contact" className="relative bg-[#070504] border-t border-white/10 text-[#D4CFC9] select-none overflow-hidden">
      
      {/* Background Subtle Warm Radial Highlights */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[350px] bg-[radial-gradient(ellipse,rgba(255,85,0,0.06)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[300px] bg-[radial-gradient(ellipse,rgba(248,177,44,0.05)_0%,transparent_70%)] pointer-events-none" />

      {/* Top Hairline Sweeping Accent */}
      <div className="max-w-7xl mx-auto h-px bg-gradient-to-r from-transparent via-[#FFA000]/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        
        {/* =========================================================================
            1. VIP EPICUREAN SOCIETY & NEWSLETTER BANNER (Top Strip)
        ========================================================================= */}
        <div className="relative rounded-3xl bg-gradient-to-r from-[#120D0A] via-[#1A130F] to-[#120D0A] border border-[#FFA000]/30 p-6 sm:p-8 md:p-10 mb-16 shadow-[0_15px_45px_rgba(0,0,0,0.8)] overflow-hidden">
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,85,0,0.12)_0%,transparent_60%)] pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5500]/10 border border-[#FF5500]/30 text-[#FFA000] text-[11px] font-bold tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{cms?.brandName || 'Flavoro Epicurean Society'}</span>
              </div>
              
              <h3 className="font-serif font-bold text-2xl sm:text-3xl text-white tracking-tight">
                {cms?.footer?.newsletterTitle || 'Unlock Exclusive Seasonal Tastings & Cellar Reserves'}
              </h3>
              
              <p className="text-xs sm:text-sm text-[#C4BCB4] font-sans font-light max-w-xl leading-relaxed">
                {cms?.footer?.description || 'Join our private guest registry for confidential invitation-only chef previews, seasonal menu tastings, and 15% off your first reservation.'}
              </p>
            </div>

            {/* Right Newsletter Form */}
            <div className="lg:col-span-5">
              <form onSubmit={handleSubscribe} className="relative flex items-center">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={cms?.footer?.newsletterPlaceholder || 'Enter your email address...'}
                  required
                  className="w-full bg-[#0E0A08] border border-white/15 focus:border-[#FF5500] text-white placeholder-white/40 text-xs sm:text-sm px-4 sm:px-5 py-3.5 rounded-full outline-none pr-36 transition-colors shadow-inner"
                />
                <button
                  type="submit"
                  className={`absolute right-1.5 px-5 sm:px-6 py-2.5 rounded-full font-sans font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer shadow-md ${
                    subscribed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gradient-to-r from-[#FF5500] to-[#E64A00] hover:from-[#FFA000] hover:to-[#FF5500] text-black hover:scale-105 active:scale-95'
                  }`}
                >
                  {subscribed ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Subscribed</span>
                    </>
                  ) : (
                    <>
                      <span>{cms?.footer?.newsletterBtnText || 'Join Society'}</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </>
                  )}
                </button>
              </form>
              <span className="text-[10px] text-[#8E867E] pl-4 pt-1.5 block">
                No spam ever. Unsubscribe with one click anytime.
              </span>
            </div>
          </div>
        </div>


        {/* =========================================================================
            2. MAIN FOOTER MULTI-COLUMN NAVIGATION GRID
        ========================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/10">
          
          {/* Column 1 (4 cols): Brand Identity, Story & Socials */}
          <div className="lg:col-span-4 space-y-4">
            <FlavoroLogo cms={cms} />

            <p className="text-xs sm:text-sm text-[#C4BCB4] leading-relaxed max-w-sm pt-1">
              A celebrated sanctuary of wood-fired gastronomy, where 800°F natural oak flame, 48-hour cold fermented sourdough, and heritage Mediterranean recipes craft unforgettable memories.
            </p>

            {/* Accolade Badges */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold text-white">
                <Star className="w-3.5 h-3.5 text-[#FFA000] fill-[#FFA000]" />
                <span>4.9 Diner Rating</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#FFA000]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Michelin Guide '26</span>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-2.5 pt-2">
              {[
                { icon: FacebookIcon, href: 'https://facebook.com', label: 'Facebook' },
                { icon: InstagramIcon, href: 'https://instagram.com', label: 'Instagram' },
                { icon: YoutubeIcon, href: 'https://youtube.com', label: 'YouTube' },
                { icon: TwitterIcon, href: 'https://twitter.com', label: 'Twitter' },
                { icon: LinkedinIcon, href: 'https://linkedin.com', label: 'LinkedIn' },
              ].map((s, idx) => {
                const IconComponent = s.icon;
                return (
                  <a
                    key={idx}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="w-9 h-9 rounded-full bg-[#120D0A] hover:bg-[#FF5500] text-white hover:text-black border border-white/10 hover:border-transparent flex items-center justify-center transition-all shadow-md hover:scale-110 active:scale-95"
                  >
                    <IconComponent className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Column 2 (2 cols): The Grand Menu */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-serif font-bold text-base sm:text-lg text-white tracking-wide">
              The Grand Menu
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {[
                { label: 'Artisan Pizzas', path: '/menu' },
                { label: 'Steaks & Flame-Grill', path: '/menu' },
                { label: 'Gourmet Burgers', path: '/menu' },
                { label: 'Handmade Pastas', path: '/menu' },
                { label: 'Full Menu Catalog', path: '/menu' },
                { label: 'Desserts & Sweets', path: '/menu' },
                { label: 'Crunch Deals & Bundles', path: '/offers' },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => handleLink(item.path)}
                    className="text-[#C4BCB4] hover:text-[#FFA000] transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 (2 cols): Experience & Heritage */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-serif font-bold text-base sm:text-lg text-white tracking-wide">
              Our Experience
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {[
                { label: 'Our Heritage & Story', path: '/about' },
                { label: 'Master Executive Chefs', path: '/chefs' },
                { label: 'Atmosphere & Gallery', path: '/gallery' },
                { label: 'Culinary Journal & Blog', path: '/blog' },
                { label: 'Special Offers & Feasts', path: '/offers' },
                { label: 'Concierge & Contact', path: '/contact' },
                { label: 'Track Live Order 📍', path: '/track-order' },
                { label: 'Table Reservations', action: handleBooking },
              ].map((item, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => {
                      if (item.action) item.action();
                      else handleLink(item.path || '/');
                    }}
                    className="text-[#C4BCB4] hover:text-[#FFA000] transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 (2 cols): Dining & Service Hours */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-serif font-bold text-base sm:text-lg text-white tracking-wide">
              Dining Hours
            </h4>

            {/* Live Service Pill */}
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Hearth Open Now</span>
            </div>

            <div className="space-y-2 text-xs sm:text-sm text-[#C4BCB4] pt-1">
              <div>
                <span className="font-bold text-white block">Lunch Service</span>
                <span className="text-[#9E968E]">{cms?.footer?.lunchHours || '12:00 PM – 3:30 PM'}</span>
              </div>
              <div>
                <span className="font-bold text-white block">Dinner Service</span>
                <span className="text-[#9E968E]">{cms?.footer?.dinnerHours || '5:30 PM – 1:00 AM'}</span>
              </div>
              <div>
                <span className="font-bold text-white block">Weekly Schedule</span>
                <span className="text-[#9E968E]">{cms?.openingHours || 'Mon - Sun: 12:00 PM - 1:00 AM'}</span>
              </div>
            </div>
          </div>

          {/* Column 5 (2 cols): Sanctuary Location & Concierge */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-serif font-bold text-base sm:text-lg text-white tracking-wide">
              Concierge
            </h4>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <a
                href={`tel:${(cms?.phone || '+92 61 4567890').replace(/\s+/g, '')}`}
                className="flex items-start gap-2 text-[#C4BCB4] hover:text-[#FFA000] transition-colors group"
              >
                <Phone className="w-4 h-4 text-[#FFA000] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <span>{cms?.phone || '+92 (61) 456-7890'}</span>
              </a>

              <a
                href={`mailto:${cms?.email || 'concierge@flavoro.com'}`}
                className="flex items-start gap-2 text-[#C4BCB4] hover:text-[#FFA000] transition-colors group"
              >
                <Mail className="w-4 h-4 text-[#FFA000] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <span className="truncate">{cms?.email || 'concierge@flavoro.com'}</span>
              </a>

              <div className="flex items-start gap-2 text-[#C4BCB4]">
                <MapPin className="w-4 h-4 text-[#FFA000] shrink-0 mt-0.5" />
                <span>{cms?.address || '742 Evergreen Promenade, Culinary District, Multan'}</span>
              </div>
            </div>

            {/* Quick Table Booking Button */}
            <div className="pt-2">
              <button
                onClick={handleBooking}
                className="w-full bg-gradient-to-r from-[#FF5500] to-[#E64A00] hover:from-[#FFA000] hover:to-[#FF5500] text-black font-sans font-bold text-xs py-2.5 px-4 rounded-full shadow-[0_4px_16px_rgba(255,85,0,0.35)] hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book a Table</span>
              </button>
            </div>
          </div>

        </div>


        {/* =========================================================================
            2.5. EMBEDDED LOCATION MAP & VALET ARRIVAL SANCTUARY
        ========================================================================= */}
        <div className="my-14 rounded-3xl bg-[#120F0D] border border-white/10 overflow-hidden shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            {/* Embedded Visual Map Container (7 Cols) */}
            <div className="lg:col-span-7 relative h-72 sm:h-80 w-full overflow-hidden bg-[#0A0807]">
              {/* Google Maps Styled Embed */}
              <iframe
                title={cms?.footer?.mapBadgeTitle || 'Flavoro Restaurant Multan Location'}
                src={cms?.footer?.mapEmbedUrl || 'https://maps.google.com/maps?q=Multan,Punjab,Pakistan&t=&z=14&ie=UTF8&iwloc=&output=embed'}
                className="w-full h-full border-0 filter invert-[90%] hue-rotate-[180deg] contrast-[1.2] opacity-85 hover:opacity-100 transition-opacity"
                loading="lazy"
              />
              
              {/* Overlay Address Badge */}
              <div className="absolute top-4 left-4 bg-black/85 backdrop-blur-md border border-white/15 px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#FF5500] animate-ping" />
                <div>
                  <span className="font-serif font-bold text-xs text-white block">{cms?.footer?.mapBadgeTitle || 'Flavoro Multan Sanctuary'}</span>
                  <span className="text-[10px] text-white/50 font-mono">{cms?.footer?.mapCoords || '30.1575° N, 71.5249° E'}</span>
                </div>
              </div>
            </div>

            {/* Arrival & Valet Information (5 Cols) */}
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-4 bg-gradient-to-br from-[#140F0C] to-[#0E0A08]">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-[10px] font-bold uppercase tracking-wider border border-[#FF5500]/20">
                  <MapPin className="w-3 h-3" />
                  <span>Sanctuary Arrival Guide</span>
                </div>

                <h4 className="font-serif font-bold text-xl sm:text-2xl text-white">
                  Visit Us on Evergreen Promenade
                </h4>

                <p className="text-xs text-white/70 leading-relaxed font-light">
                  742 Evergreen Promenade, Culinary District, Multan. Located just off Gulgasht Avenue with direct private driveway access.
                </p>

                <div className="space-y-2 pt-1 text-xs text-white/60">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF5500]" />
                    <span>Complimentary Secure Valet Parking at Porte-Cochère</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF5500]" />
                    <span>Step-Free Wheelchair & Stroller Accessible Entrance</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF5500]" />
                    <span>Private Chauffeur & VIP Driver Waiting Lounge</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <a
                  href="https://maps.google.com/?q=Multan,Punjab,Pakistan"
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-full bg-[#FF5500] hover:bg-[#FFA000] text-black font-bold text-xs uppercase tracking-wider transition-all inline-flex items-center gap-1.5 shadow-md shadow-[#FF5500]/20"
                >
                  <span>Open in Google Maps</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={handleBooking}
                  className="px-4 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/10 text-white font-semibold text-xs uppercase tracking-wider transition-all border border-white/10"
                >
                  Reserve Table
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            3. BOTTOM LEGAL, ACCREDITATION & COPYRIGHT BAR
        ========================================================================= */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#9E968E] gap-4">
          {/* Copyright & Handcrafted tagline */}
          <div className="flex items-center gap-2 flex-wrap text-center sm:text-left">
            <span>{cms?.footer?.copyrightText || '© 2026 Flavoro Restaurant Group Ltd. All Rights Reserved.'}</span>
            <span className="hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1 text-[#C4BCB4]">
              Crafted with <Heart className="w-3.5 h-3.5 text-[#FF5500] fill-[#FF5500] inline" /> & Natural Flame
            </span>
          </div>

          {/* Legal / Policy Links */}
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
            <button
              onClick={() => onOpenInfo?.('privacy')}
              className="hover:text-[#FFA000] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              onClick={() => onOpenInfo?.('terms')}
              className="hover:text-[#FFA000] transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <span>•</span>
            <button
              onClick={() => onOpenInfo?.('story')}
              className="hover:text-[#FFA000] transition-colors cursor-pointer"
            >
              Sustainability
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
