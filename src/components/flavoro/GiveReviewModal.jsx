import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Check, Sparkles, Send, Award, Heart } from 'lucide-react';
import { sound } from '../../utils/audio';

export default function GiveReviewModal({ isOpen, onClose, onSubmitReview }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [dishOrdered, setDishOrdered] = useState('Truffle & Wild Funghi Pizza');
  const [reviewText, setReviewText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !reviewText.trim()) return;

    sound.playChime();
    const newReview = {
      id: Date.now(),
      name: name.trim(),
      role: role.trim() || 'Verified Diner',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      rating,
      dishOrdered,
      review: reviewText.trim(),
      date: 'Just now',
    };

    if (onSubmitReview) {
      onSubmitReview(newReview);
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setName('');
      setRole('');
      setReviewText('');
      setRating(5);
      onClose();
    }, 2200);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-lg bg-[#120F0D] border border-white/15 rounded-3xl p-6 sm:p-8 text-white z-10 shadow-[0_25px_70px_rgba(0,0,0,0.9)] overflow-hidden"
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[radial-gradient(ellipse_at_top_right,rgba(255,85,0,0.15)_0%,transparent_70%)] pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={() => {
              sound.playPop();
              onClose();
            }}
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 text-white/70 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-xl">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <h3 className="font-serif font-bold text-2xl text-white">Thank You for Your Review!</h3>
              <p className="text-sm text-white/70 max-w-sm mx-auto leading-relaxed">
                Your dining feedback has been added directly to our culinary wall. The Flavoro kitchen team truly appreciates your support!
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-[10px] font-bold uppercase tracking-wider border border-[#FF5500]/20">
                  <Sparkles className="w-3 h-3" />
                  <span>Verified Guest Feedback</span>
                </div>
                <h3 className="font-serif font-black text-2xl sm:text-3xl text-white">
                  Share Your Dining Experience
                </h3>
                <p className="text-xs text-white/60">
                  Tell our chefs and fellow diners how your evening at Flavoro tasted.
                </p>
              </div>

              {/* Star Rating Selector */}
              <div className="pt-2">
                <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-1.5 font-mono">
                  Your Overall Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => {
                        sound.playPop();
                        setRating(star);
                      }}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 text-2xl text-amber-400 transition-transform hover:scale-125 focus:outline-none"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          (hoverRating || rating) >= star
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-white/20'
                        } transition-colors`}
                      />
                    </button>
                  ))}
                  <span className="text-xs text-amber-300 font-bold ml-2 font-mono">
                    {rating === 5 ? 'Exceptional (5.0)' : rating === 4 ? 'Great (4.0)' : `${rating}.0 Stars`}
                  </span>
                </div>
              </div>

              {/* Guest Name & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-1 font-mono">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alexander Vance"
                    className="w-full bg-black/60 border border-white/15 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF5500]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-1 font-mono">
                    Role or City (Optional)
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Multan, PK / Food Enthusiast"
                    className="w-full bg-black/60 border border-white/15 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF5500]"
                  />
                </div>
              </div>

              {/* Dish Ordered */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-1 font-mono">
                  Favorite Dish You Enjoyed
                </label>
                <select
                  value={dishOrdered}
                  onChange={(e) => setDishOrdered(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-[#FF5500]"
                >
                  <option value="Truffle & Wild Funghi Pizza">Truffle & Wild Funghi Pizza</option>
                  <option value="Calabrian Diavola Rustica">Calabrian Diavola Rustica</option>
                  <option value="Classic Margherita D.O.P.">Classic Margherita D.O.P.</option>
                  <option value="Charcoal Dry-Aged Angus Ribeye">Charcoal Dry-Aged Angus Ribeye</option>
                  <option value="Handmade Fettuccine al Tartufo">Handmade Fettuccine al Tartufo</option>
                  <option value="The Grand Flavoro Feast">The Grand Flavoro Feast</option>
                  <option value="Sparkling Blood Orange Spritz">Sparkling Blood Orange Spritz</option>
                  <option value="Sourdough Bomboloni al Pistacchio">Sourdough Bomboloni al Pistacchio</option>
                </select>
              </div>

              {/* Review Text */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-1 font-mono">
                  Your Review *
                </label>
                <textarea
                  required
                  rows="3"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share details on the flavors, oven blister, atmosphere, or table service..."
                  className="w-full bg-black/60 border border-white/15 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-[#FF5500]/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Publish Diner Review</span>
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
