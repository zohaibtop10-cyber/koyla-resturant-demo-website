import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronDown, ChevronUp, MessageSquarePlus, CheckCircle2 } from 'lucide-react';
import { sound } from '../../utils/audio';
import GiveReviewModal from '../flavoro/GiveReviewModal';

export default function TestimonialsSection({ cms }) {
  const revCfg = cms?.homeSections?.reviewsSection || {};
  const accent = revCfg.accentColor || cms?.themeColor || '#FF5500';
  const [isExpanded, setIsExpanded] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const defaultReviews = [
    {
      id: 1,
      name: "Sophia Bennett",
      role: "Private Collector",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      dishOrdered: "Oak-Charred Filet & Truffle Pizza",
      review: "An absolute masterclass in gastronomy. The oak-charred filet with bordelaise and Grand Cru pairings left our entire anniversary party completely enchanted.",
    },
    {
      id: 2,
      name: "David Sterling",
      role: "Architecture Director",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      dishOrdered: "Charcoal Dry-Aged Ribeye",
      review: "The design atmosphere is second to none. Dim candlelit rooms, amber velvet accents, and flawless hospitality that rivals Parisian palace dining.",
    },
  ];

  const [reviewsList, setReviewsList] = useState(() =>
    Array.isArray(revCfg.reviews) ? revCfg.reviews : defaultReviews
  );

  useEffect(() => {
    if (Array.isArray(revCfg.reviews)) {
      setReviewsList(revCfg.reviews);
    }
  }, [revCfg.reviews]);

  const handleAddNewReview = (newRev) => {
    setReviewsList((prev) => [newRev, ...prev]);
  };

  const displayedReviews = isExpanded ? reviewsList : reviewsList.slice(0, 4);

  return (
    <section className="bg-[#070504] text-white py-24 px-4 sm:px-6 relative overflow-hidden border-t border-white/[0.06] select-none">
      
      {/* Background Soft Amber Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-[radial-gradient(ellipse,rgba(255,85,0,0.06)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10 space-y-10">

        {/* Centered Serif Heading with Action Button */}
        <div className="text-center relative">
          <span style={{ color: accent }} className="text-[11px] uppercase tracking-[0.28em] font-bold block mb-2">
            {revCfg.badgeText || 'Guest Sentiments'}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
            {revCfg.heading || 'What Our Guests Say'}
          </h2>
          <p className="text-sm text-neutral-400 mt-2 font-light max-w-xl mx-auto leading-relaxed">
            {revCfg.subtitle || 'Verified reflections from patrons who have experienced the magic of Flavoro.'}
          </p>

          {/* Give Review Button in Header */}
          <div className="mt-5 flex justify-center">
            <button
              onClick={() => {
                sound.playPop();
                setIsReviewModalOpen(true);
              }}
              style={{ background: `linear-gradient(to right, ${accent}, ${cms?.secondaryColor || '#FFA000'})` }}
              className="px-6 py-2.5 rounded-full text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4 stroke-[2.5]" />
              <span>+ {revCfg.giveReviewBtnText || 'Give Your Review'}</span>
            </button>
          </div>
        </div>

        {/* Offset Grid with Original Card Design Layout */}
        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {displayedReviews.map((rev) => (
              <div
                key={rev.id}
                className={`bg-[#120F0D]/90 border border-white/10 hover:border-[#FF5500]/40 rounded-xl p-4 sm:p-5 flex items-start gap-4 transition-all duration-300 shadow-xl group hover:-translate-y-0.5 ${
                  rev.offset ? 'md:translate-x-3' : ''
                }`}
              >
                {/* Full-Color Square/Rounded Portrait Avatar */}
                <img
                  src={rev.avatar}
                  alt={rev.name}
                  className="w-16 h-16 rounded-lg object-cover ring-1 ring-[#FF5500]/25 shrink-0 group-hover:ring-[#FF5500]/60 transition-all shadow-md"
                />

                {/* Right Review Content */}
                <div className="flex-1 min-w-0">
                  {/* Top Row: Guest Name & Stars */}
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-white text-sm truncate">
                        {rev.name}
                      </h4>
                      <span className="text-[10px] text-neutral-400 block font-light">
                        {rev.role}
                      </span>
                    </div>

                    {/* 5 Crisp Filled Star Icons */}
                    <div className="flex items-center gap-0.5 text-[#FFA000]">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#FFA000] stroke-[#FFA000]" />
                      ))}
                    </div>
                  </div>

                  {/* Optional Dish Ordered Pill */}
                  {rev.dishOrdered && (
                    <div className="mt-1">
                      <span className="text-[9.5px] font-mono text-[#FF5500] bg-[#FF5500]/10 border border-[#FF5500]/20 px-2 py-0.5 rounded-full inline-block">
                        Ordered: {rev.dishOrdered}
                      </span>
                    </div>
                  )}

                  {/* Italic Review Quote Text */}
                  <p className="text-xs text-neutral-300 font-light leading-relaxed italic line-clamp-3 mt-2">
                    "{rev.review}"
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Show More / Show Less Button */}
          {reviewsList.length > 4 && (
            <div className="text-center pt-8">
              <button
                onClick={() => {
                  sound.playPop();
                  setIsExpanded(!isExpanded);
                }}
                className="px-6 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white/80 hover:text-white text-xs font-semibold uppercase tracking-wider transition-all inline-flex items-center gap-2 border border-white/10 cursor-pointer shadow"
              >
                <span>{isExpanded ? 'Show Less Reviews' : `Read All ${reviewsList.length} Verified Reviews`}</span>
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Give Review Modal */}
      <GiveReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmitReview={handleAddNewReview}
      />
    </section>
  );
}
