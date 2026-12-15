import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2, ArrowRight, Camera } from 'lucide-react';
import { sound } from '../../utils/audio';

export default function AtmosphereGallery({ onNavigateGallery, cms }) {
  const [activeLightboxIndex, setActiveLightboxIndex] = useState(null);
  const galCfg = cms?.homeSections?.gallerySection || {};

  // Dynamic Gallery Items from CMS (fallback only if CMS has no array)
  const cmsMedia = galCfg.mediaItems;
  const galleryItems = Array.isArray(cmsMedia)
    ? cmsMedia
        .filter((m) => m.type !== 'video' && m.url)
        .map((m, idx) => ({
          id: m.id || idx + 1,
          title: m.title || 'Restaurant Moment',
          subtitle: m.subtitle || m.category || 'Atmosphere',
          image: m.url,
        }))
    : [
        { id: 1, title: 'The Grand Dining Hall', subtitle: 'Gilded chandeliers and warm candlelit tables', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80' },
        { id: 2, title: 'Artisan Mixology Bar', subtitle: 'Vintage spirits and hand-carved ice cocktails', image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80' },
        { id: 3, title: "The Sommelier's Reserve", subtitle: 'Subterranean cellar with vintage reserves', image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80' },
      ];

  // Group into 3 vertical columns dynamically for stepped architectural rhythm
  const col1 = galleryItems.filter((_, i) => i % 3 === 0);
  const col2 = galleryItems.filter((_, i) => i % 3 === 1);
  const col3 = galleryItems.filter((_, i) => i % 3 === 2);

  const openLightbox = (index) => {
    sound.playPop();
    setActiveLightboxIndex(index);
  };

  const nextLightbox = (e) => {
    e.stopPropagation();
    sound.playPop();
    setActiveLightboxIndex((prev) => (prev + 1) % galleryItems.length);
  };

  const prevLightbox = (e) => {
    e.stopPropagation();
    sound.playPop();
    setActiveLightboxIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
  };

  return (
    <section className="bg-[#070504] text-white py-24 px-6 relative overflow-hidden">
      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Centered Section Header */}
        <div className="text-center max-w-xl mx-auto mb-6">
          <span className="text-[11px] uppercase tracking-[0.28em] text-[#F8B12C] font-bold block mb-2">
            {galCfg.badgeText || 'Atmospheric Splendor'}
          </span>
          <h2 className="font-['Playfair_Display',serif] text-4xl sm:text-5xl font-bold text-white tracking-tight">
            {galCfg.heading || 'A Glimpse of Flavoro'}
          </h2>
          <p className="text-sm text-neutral-400 mt-3 leading-relaxed font-light">
            {galCfg.subtitle || 'Where intimate table settings meet warm golden lighting, craft mixology, and haute dining artistry.'}
          </p>
        </div>

        {/* Staggered 3-Column Masonry Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          
          {/* Column 1 (Left - Stepped downward on desktop md:mt-12) */}
          <div className="space-y-5 md:mt-12">
            {col1.map((item) => (
              <div
                key={item.id}
                onClick={() => openLightbox(Math.max(0, galleryItems.findIndex((g) => g.id === item.id)))}
                className="rounded-2xl overflow-hidden aspect-[4/3] relative group border border-white/10 hover:border-[#FF5500]/50 transition-all duration-500 shadow-xl cursor-pointer"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {/* Bottom Dark-Crimson Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-[#1B1613]/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity flex flex-col justify-end p-4">
                  <span className="text-xs font-serif font-bold text-white group-hover:text-[#F8B12C] transition-colors">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-neutral-300 line-clamp-1 font-light">
                    {item.subtitle}
                  </span>
                </div>
                <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>

          {/* Column 2 (Center - Elevated at md:mt-0) */}
          <div className="space-y-5 md:mt-0">
            {col2.map((item) => (
              <div
                key={item.id}
                onClick={() => openLightbox(Math.max(0, galleryItems.findIndex((g) => g.id === item.id)))}
                className="rounded-2xl overflow-hidden aspect-[4/3] relative group border border-white/10 hover:border-[#FF5500]/50 transition-all duration-500 shadow-xl cursor-pointer"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {/* Bottom Dark-Crimson Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-[#1B1613]/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity flex flex-col justify-end p-4">
                  <span className="text-xs font-serif font-bold text-white group-hover:text-[#F8B12C] transition-colors">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-neutral-300 line-clamp-1 font-light">
                    {item.subtitle}
                  </span>
                </div>
                <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>

          {/* Column 3 (Right - Stepped downward on desktop md:mt-12) */}
          <div className="space-y-5 md:mt-12">
            {col3.map((item) => (
              <div
                key={item.id}
                onClick={() => openLightbox(Math.max(0, galleryItems.findIndex((g) => g.id === item.id)))}
                className="rounded-2xl overflow-hidden aspect-[4/3] relative group border border-white/10 hover:border-[#FF5500]/50 transition-all duration-500 shadow-xl cursor-pointer"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {/* Bottom Dark-Crimson Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-[#1B1613]/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity flex flex-col justify-end p-4">
                  <span className="text-xs font-serif font-bold text-white group-hover:text-[#F8B12C] transition-colors">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-neutral-300 line-clamp-1 font-light">
                    {item.subtitle}
                  </span>
                </div>
                <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Section Gateway to Dedicated Atmosphere Gallery Page */}
        <div className="pt-10 text-center">
          <button
            onClick={() => {
              sound.playPop();
              if (onNavigateGallery) onNavigateGallery();
            }}
            className="px-8 py-4 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-[#FF5500]/20 inline-flex items-center gap-2 cursor-pointer group"
          >
            <span>See More in Full Atmosphere Gallery (30+ Photos)</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
          </button>
        </div>

      </div>

      {/* Fullscreen Glassmorphic Lightbox Modal */}
      {activeLightboxIndex !== null && galleryItems[activeLightboxIndex] && (
        <div
          onClick={() => setActiveLightboxIndex(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200"
        >
          {/* Close Button */}
          <button
            onClick={() => setActiveLightboxIndex(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition z-20 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Prev Button */}
          <button
            onClick={prevLightbox}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 border border-white/20 text-white hover:bg-[#FF5500] hover:text-black transition z-20 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Next Button */}
          <button
            onClick={nextLightbox}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 border border-white/20 text-white hover:bg-[#FF5500] hover:text-black transition z-20 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Active Image Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[85vh] rounded-2xl overflow-hidden border border-white/20 shadow-2xl"
          >
            <img
              src={galleryItems[activeLightboxIndex].image}
              alt={galleryItems[activeLightboxIndex].title}
              className="w-full h-full max-h-[75vh] object-contain bg-black"
            />
            <div className="bg-[#141111] p-4 text-center border-t border-white/10">
              <h4 className="font-['Playfair_Display',serif] text-lg font-bold text-white">
                {galleryItems[activeLightboxIndex].title}
              </h4>
              <p className="text-xs text-neutral-400 mt-1">
                {galleryItems[activeLightboxIndex].subtitle}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
