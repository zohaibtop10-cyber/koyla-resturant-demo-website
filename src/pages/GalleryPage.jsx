import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Sparkles, X, ChevronLeft, ChevronRight, Eye, Calendar, ArrowRight } from 'lucide-react';
import { sound } from '../utils/audio';

const GALLERY_CATEGORIES = [
  { id: 'all', label: 'All Spaces & Plates' },
  { id: 'hearth', label: 'The Hearth & Fire' },
  { id: 'salons', label: 'Dining Salons' },
  { id: 'dishes', label: 'Plated Culinary Art' },
  { id: 'private', label: 'Private Celebrations' },
];

const GALLERY_PHOTOS = [
  {
    id: 1,
    title: 'Wood-Fired Hearth at 800°F',
    category: 'hearth',
    subtitle: 'Multani Acacia & Hickory Embers',
    aspect: 'aspect-[4/5]',
    src: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80',
    description: 'The ancient stone dome oven roasting slow-fermented pizzas in 90 seconds flat.',
  },
  {
    id: 2,
    title: 'The Amber Dining Salon',
    category: 'salons',
    subtitle: 'Intimate Candlelit Booths',
    aspect: 'aspect-[16/10]',
    src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80',
    description: 'Rich velvet banquettes, low acoustic ceilings, and custom blown amber glass lanterns.',
  },
  {
    id: 3,
    title: 'Classic Margherita D.O.P.',
    category: 'dishes',
    subtitle: 'San Marzano & Buffalo Mozzarella',
    aspect: 'aspect-square',
    src: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=1000&q=80',
    description: 'Charred honeycomb crust with fresh hand-torn basil and cold-pressed extra virgin olive oil.',
  },
  {
    id: 4,
    title: 'The Wine Cellar & Bar',
    category: 'salons',
    subtitle: 'Artisanal Infusions & Botanicals',
    aspect: 'aspect-[4/3]',
    src: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
    description: 'Curated natural fermentations, cold-pressed shrubs, and botanical tonics.',
  },
  {
    id: 5,
    title: 'Charcoal Flame-Grilled Tomahawk',
    category: 'dishes',
    subtitle: 'Dry-Aged 45 Days',
    aspect: 'aspect-[4/5]',
    src: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80',
    description: 'Carved table-side with rosemary butter, smoked sea salt, and bone marrow jus.',
  },
  {
    id: 6,
    title: 'Grand Banquet Table',
    category: 'private',
    subtitle: 'Private Dining for up to 30 Guests',
    aspect: 'aspect-[16/10]',
    src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80',
    description: 'Solid aged walnut dining table reserved for family milestones and celebrations.',
  },
  {
    id: 7,
    title: 'Truffle Funghi Sourdough',
    category: 'dishes',
    subtitle: 'Wild Forest Mushrooms & White Truffle',
    aspect: 'aspect-square',
    src: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80',
    description: 'Hand-picked chanterelles and cremini mushrooms with fior di latte.',
  },
  {
    id: 8,
    title: 'Open Hearth Brigade in Motion',
    category: 'hearth',
    subtitle: 'Live Fire Mastery',
    aspect: 'aspect-[4/3]',
    src: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=80',
    description: 'Executive Chef Matteo Moretti inspecting crust blister patterns at peak dinner service.',
  },
  {
    id: 9,
    title: 'Patisserie Plating & Gold Leaf',
    category: 'dishes',
    subtitle: 'Pastry Arts by Chef Isabella',
    aspect: 'aspect-[4/5]',
    src: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1000&q=80',
    description: 'Pistachio molten lava pastry served with Madagascar vanilla bean gelato.',
  },
];

export default function GalleryPage({ onNavigateHome, onOpenBooking, cms }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);
  const pg = cms?.pages?.galleryPage || {};
  const cmsMedia = cms?.homeSections?.gallerySection?.mediaItems;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const allPhotos = (cmsMedia && cmsMedia.length > 0)
    ? cmsMedia
        .filter((m) => m.type !== 'video')
        .map((m, i) => ({
          id: m.id || i,
          title: m.title,
          subtitle: m.subtitle || m.category,
          category: (m.category || 'dining').toLowerCase().includes('kitchen') ? 'kitchen' : (m.category || 'dining').toLowerCase().includes('dish') ? 'dishes' : 'dining',
          src: m.url,
          aspect: 'aspect-[4/3]',
        }))
    : GALLERY_PHOTOS;

  const filteredPhotos = allPhotos.filter((photo) => {
    if (selectedCategory === 'all') return true;
    return photo.category === selectedCategory;
  });

  const activePhoto = activePhotoIndex !== null ? filteredPhotos[activePhotoIndex] : null;

  const nextPhoto = () => {
    sound.playPop();
    setActivePhotoIndex((prev) => (prev + 1) % filteredPhotos.length);
  };

  const prevPhoto = () => {
    sound.playPop();
    setActivePhotoIndex((prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length);
  };

  return (
    <div className="min-h-screen bg-[#070504] text-white selection:bg-[#FF5500] selection:text-black pt-28 pb-24">
      {/* 1. Page Header with Ambient Backlight */}
      <section className="relative px-6 py-12 md:py-16 text-center overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,85,0,0.15)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070504]/50 via-transparent to-[#070504] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 space-y-4">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">
            <span className="w-8 h-px bg-[#FF5500]/40" />
            <span>{pg.heroBadge || 'Atmosphere & Aesthetics'}</span>
            <span className="w-8 h-px bg-[#FF5500]/40" />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white">
            {pg.heroTitle || 'A Symphony of Stone & Flame'}
          </h1>

          <p className="text-sm md:text-base text-white/70 max-w-2xl mx-auto font-light leading-relaxed">
            {pg.heroSubtitle || 'Take a visual tour through our warm amber dining rooms, roaring wood-fired hearths, and exquisitely plated culinary creations.'}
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
            <span className="text-[#FF5500]">Atmosphere Gallery</span>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-6">
            {GALLERY_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    sound.playPop();
                    setSelectedCategory(cat.id);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#FF5500] text-black shadow-lg shadow-[#FF5500]/20 scale-105'
                      : 'bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white border border-white/[0.05]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Masonry Gallery Grid */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {filteredPhotos.map((photo, idx) => (
            <motion.div
              key={photo.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              onClick={() => {
                sound.playPop();
                setActivePhotoIndex(idx);
              }}
              className="break-inside-avoid group relative rounded-3xl overflow-hidden bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/50 transition-all duration-500 cursor-pointer shadow-xl hover:shadow-[#FF5500]/10"
            >
              <div className={`w-full ${photo.aspect || 'aspect-[4/3]'} overflow-hidden`}>
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                />
              </div>

              {/* Gradient Scrim & Hover Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

              {/* Hover Zoom Icon */}
              <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/15 flex items-center justify-center text-white/80 group-hover:text-[#FF5500] group-hover:scale-110 transition-all opacity-0 group-hover:opacity-100">
                <Eye className="w-4 h-4" />
              </div>

              {/* Caption Content */}
              <div className="absolute bottom-5 left-5 right-5 space-y-1">
                <span className="text-[10px] text-[#FF5500] uppercase tracking-wider font-semibold">
                  {photo.subtitle}
                </span>
                <h3 className="font-serif font-bold text-lg text-white group-hover:text-[#FF5500] transition-colors">
                  {photo.title}
                </h3>
                <p className="text-xs text-white/60 line-clamp-2 pt-0.5">
                  {photo.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
            onClick={() => setActivePhotoIndex(null)}
          >
            {/* Close Button */}
            <button
              onClick={() => setActivePhotoIndex(null)}
              className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors z-20"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Prev / Next Controls */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevPhoto();
              }}
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-[#FF5500] hover:text-black text-white flex items-center justify-center transition-all z-20"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                nextPhoto();
              }}
              className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-[#FF5500] hover:text-black text-white flex items-center justify-center transition-all z-20"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Center Content */}
            <div
              className="max-w-4xl w-full max-h-[85vh] flex flex-col items-center space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative rounded-2xl overflow-hidden border border-white/10 max-h-[70vh] shadow-2xl">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  className="max-w-full max-h-[70vh] object-contain"
                />
              </div>

              <div className="text-center space-y-1">
                <span className="text-xs text-[#FF5500] uppercase tracking-wider font-semibold font-mono">
                  {activePhoto.subtitle}
                </span>
                <h3 className="font-serif font-bold text-2xl text-white">
                  {activePhoto.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/70 max-w-xl mx-auto">
                  {activePhoto.description}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Private Event Spaces & Banqueting Inquiries */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 mt-12">
        <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-8 md:p-14 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <span className="text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">Celebrations & Private Hire</span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
                Host Your Private Milestone with Flavoro
              </h2>
              <p className="text-sm text-white/70 leading-relaxed font-light">
                Whether an intimate anniversary dinner for 10 or an exclusive wedding banqueting salon for 120 guests, our events team customizes multi-course wood-fired menus, personalized tabletop florals, and private sommelier service.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <button
                  onClick={() => {
                    sound.playPop();
                    if (onOpenBooking) onOpenBooking();
                  }}
                  className="px-6 py-3.5 rounded-xl bg-[#FF5500] text-black font-bold text-xs uppercase tracking-wider hover:bg-[#FFA000] transition-all shadow-lg shadow-[#FF5500]/15"
                >
                  Inquire Private Dining
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black/50 border border-white/10 rounded-2xl p-5 space-y-2">
                <span className="text-xs text-[#FF5500] font-bold uppercase tracking-wider">The Hearth Hall</span>
                <p className="text-2xl font-serif font-bold text-white">120 Guests</p>
                <p className="text-[11px] text-white/50 leading-relaxed">Full restaurant buyout including open kitchen and private terrace lounge.</p>
              </div>
              <div className="bg-black/50 border border-white/10 rounded-2xl p-5 space-y-2">
                <span className="text-xs text-[#FF5500] font-bold uppercase tracking-wider">Cellar Salon</span>
                <p className="text-2xl font-serif font-bold text-white">24 Guests</p>
                <p className="text-[11px] text-white/50 leading-relaxed">Acoustically secluded room with private sommelier bar and fireplace.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
