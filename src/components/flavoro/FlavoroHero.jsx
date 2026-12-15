import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Utensils, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { sound } from '../../utils/audio';

export default function FlavoroHero({ onOpenBooking, cms }) {
  const heroCfg = cms?.homeSections?.hero || {};
  const accentColor = heroCfg.accentColor || cms?.themeColor || '#FF5500';
  const bgColor = heroCfg.bgColor || cms?.backgroundColor || '#070504';
  const slides = Array.isArray(heroCfg.slides) && heroCfg.slides.length > 0
    ? heroCfg.slides
    : [{ title: 'Signature Feast', img: '/images/flavoro-hero-feast.jpg' }];
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (slideIdx >= slides.length) setSlideIdx(0);
  }, [slides.length, slideIdx]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(id);
  }, [slides.length]);

  const currentSlide = slides[slideIdx % slides.length] || slides[0];
  const heroImg = currentSlide?.img || '/images/flavoro-hero-feast.jpg';

  const scrollToMenu = () => {
    sound.playPop();
    const menuSection = document.getElementById('menu') || document.getElementById('offers');
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookingClick = () => {
    sound.playChime();
    if (onOpenBooking) {
      onOpenBooking();
    }
  };

  return (
    <section
      id="home"
      style={{ backgroundColor: bgColor }}
      className="relative w-full min-h-[660px] md:min-h-[740px] lg:h-screen lg:max-h-[960px] overflow-hidden flex items-center select-none pt-24 pb-16 px-6 sm:px-10 lg:px-16"
    >
      {/* =========================================================================
          1. BACKGROUND HERO IMAGE
      ========================================================================= */}
      <motion.img
        key={heroImg}
        initial={{ scale: 1.05, opacity: 0.4 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        src={heroImg}
        alt={currentSlide?.title || heroCfg.headlineLine1 || 'Flavoro Artisan Wood-Fired Feast'}
        className="absolute inset-0 w-full h-full object-cover object-right md:object-center z-0 pointer-events-none select-none"
      />
      {slides.length > 1 && (
        <div className="absolute bottom-8 right-6 sm:right-12 z-30 flex items-center gap-2 bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-full">
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
            className="text-white/75 hover:text-white cursor-pointer"
            aria-label="Previous Hero Slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5">
            {slides.map((sl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlideIdx(idx)}
                title={sl.title}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  slideIdx === idx ? 'w-5 bg-[#FF5500]' : 'w-2 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
            className="text-white/75 hover:text-white cursor-pointer"
            aria-label="Next Hero Slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* =========================================================================
          2. ATMOSPHERIC GRADIENT OVERLAYS (Guarantees Pristine Text Contrast)
      ========================================================================= */}
      {/* Left-to-Right Obsidian Gradient Mask */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#070504] via-[#070504]/80 sm:via-[#070504]/55 to-transparent z-10 pointer-events-none" />

      {/* Top Header Dark Vignette */}
      <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#070504]/90 to-transparent z-10 pointer-events-none" />

      {/* Bottom Soft Fade into Next Section */}
      <div className="absolute bottom-0 inset-x-0 h-36 bg-gradient-to-t from-[#070504] via-[#070504]/80 to-transparent z-10 pointer-events-none" />

      {/* Radial Warm Glow centered on the Pizza */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(255,85,0,0.12)_0%,transparent_70%)] pointer-events-none z-10 hidden md:block" />


      {/* =========================================================================
          3. FLOATING FRESH HERB LEAF ACCENTS (Matches Image 1 Floating Leaves)
      ========================================================================= */}
      {/* Floating Basil Leaf Top-Center */}
      <motion.div
        animate={{
          y: [-6, 6, -6],
          rotate: [-4, 6, -4],
        }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[22%] left-[46%] sm:left-[50%] z-20 pointer-events-none hidden sm:block"
      >
        <svg
          viewBox="0 0 40 40"
          className="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)]"
          fill="none"
        >
          {/* Stylized Basil Leaf */}
          <path
            d="M8 28C8 28 10 14 26 10C34 8 36 12 34 18C30 30 18 32 8 28Z"
            fill="#529B27"
          />
          <path
            d="M12 26C16 20 22 16 32 12"
            stroke="#76C93C"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M18 22C21 21 24 22 26 24"
            stroke="#76C93C"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>

      {/* Floating Basil Leaf Lower-Left */}
      <motion.div
        animate={{
          y: [8, -8, 8],
          rotate: [12, 2, 12],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute bottom-10 left-4 sm:left-10 z-20 pointer-events-none opacity-80"
      >
        <svg
          viewBox="0 0 40 40"
          className="w-7 h-7 sm:w-9 sm:h-9 drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]"
          fill="none"
        >
          <path
            d="M32 30C32 30 30 15 14 11C6 9 4 13 6 19C10 31 22 33 32 30Z"
            fill="#43861E"
          />
          <path
            d="M28 28C24 21 18 17 8 13"
            stroke="#6BBF34"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>


      {/* =========================================================================
          4. MAIN HERO CONTENT — LEFT COLUMN (Exact 1:1 Image 1 Layout)
      ========================================================================= */}
      <div className="relative z-20 max-w-2xl lg:max-w-xl xl:max-w-2xl flex flex-col justify-center">
        {/* Eyebrow Script: Good Food, Good Mood ♡ */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="flex items-center gap-2 mb-2 sm:mb-3"
        >
          <span
            style={{ color: accentColor }}
            className="font-script text-2xl sm:text-3xl md:text-[34px] tracking-wide drop-shadow-[0_2px_12px_rgba(255,85,0,0.45)]"
          >
            {heroCfg.badgeText || cms?.heroBadge || 'Good Food, Good Mood'}
          </span>
          {/* Hand-Drawn Heart Doodle */}
          <svg
            style={{ color: accentColor }}
            className="w-5 h-5 -rotate-12 drop-shadow-[0_2px_8px_rgba(255,85,0,0.5)]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </motion.div>

        {/* Display Headline: Two-Line Luxury Typography */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="space-y-0.5 sm:space-y-1"
        >
          {/* Line 1 */}
          <h1 className="font-serif font-bold text-white text-5xl sm:text-6xl md:text-7xl lg:text-[76px] xl:text-[82px] tracking-tight leading-[1.06] drop-shadow-[0_4px_28px_rgba(0,0,0,0.95)]">
            {heroCfg.headlineLine1 || cms?.heroTitle || 'Delicious Food'}
          </h1>

          {/* Line 2 */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span
              style={{ color: accentColor }}
              className="font-script text-4xl sm:text-5xl md:text-6xl lg:text-[68px] xl:text-[74px] font-normal tracking-wide leading-tight drop-shadow-[0_4px_22px_rgba(255,85,0,0.38)]"
            >
              {heroCfg.headlineLine2 || 'Made with Love'}
            </span>
            {/* White/Orange Heart Doodle Accent */}
            <svg
              className="w-8 h-8 sm:w-10 sm:h-10 text-white/90 rotate-6 stroke-[1.8] drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </div>
        </motion.div>

        {/* Vertical Accent Quote Bar & Description Paragraph */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          style={{ borderColor: accentColor }}
          className="border-l-2 pl-4 sm:pl-5 my-6 sm:my-7 max-w-lg"
        >
          <p className="text-[#E4DDD6] text-sm sm:text-base md:text-lg leading-relaxed font-sans font-normal drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            {heroCfg.subtitle || cms?.heroSubtitle || 'Experience the perfect blend of taste, quality, and happiness in every bite.'}
          </p>
        </motion.div>

        {/* Dual Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.65 }}
          className="flex items-center gap-3.5 sm:gap-4 flex-wrap"
        >
          {/* Primary Solid Pill Button */}
          <button
            onClick={scrollToMenu}
            style={{
              background: `linear-gradient(to right, ${accentColor}, ${cms?.secondaryColor || '#E64A00'})`,
              color: cms?.buttonTextColor || '#FFFFFF',
            }}
            className="group font-sans font-bold text-sm sm:text-base px-6 sm:px-7 py-3 sm:py-3.5 rounded-full flex items-center gap-2.5 shadow-[0_4px_22px_rgba(255,85,0,0.45)] hover:shadow-[0_6px_32px_rgba(255,85,0,0.65)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <Utensils className="w-4 h-4 stroke-[2.4]" />
            <span>{heroCfg.primaryBtnText || 'Explore Menu'}</span>
          </button>

          {/* Secondary Outlined Glass Pill Button: Book a Table */}
          <button
            onClick={handleBookingClick}
            className="group border border-white/45 hover:border-[#FF5500] bg-black/40 hover:bg-black/60 backdrop-blur-md text-white hover:text-[#FF5500] font-sans font-semibold text-sm sm:text-base px-6 sm:px-7 py-3 sm:py-3.5 rounded-full flex items-center gap-2.5 shadow-[0_4px_18px_rgba(0,0,0,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-white group-hover:text-[#FF5500] stroke-[2.2] transition-colors" />
            <span>{heroCfg.secondaryBtnText || 'Book a Table'}</span>
          </button>
        </motion.div>

        {/* Carousel Pagination Dots Indicator (Bottom Left of Content, Image 1) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex items-center gap-2 mt-8 sm:mt-10 pt-2"
        >
          {/* Active Dot (Orange Pill) */}
          <span className="w-7 sm:w-8 h-2 rounded-full bg-[#FF5500] shadow-[0_0_10px_rgba(255,85,0,0.85)]" />
          {/* Inactive Dots */}
          <span className="w-2 sm:w-2.5 h-2 rounded-full bg-white/35 hover:bg-white/60 transition-colors cursor-pointer" />
          <span className="w-2 sm:w-2.5 h-2 rounded-full bg-white/35 hover:bg-white/60 transition-colors cursor-pointer" />
          <span className="w-2 sm:w-2.5 h-2 rounded-full bg-white/35 hover:bg-white/60 transition-colors cursor-pointer" />
        </motion.div>
      </div>
    </section>
  );
}
