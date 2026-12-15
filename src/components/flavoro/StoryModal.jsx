import React from 'react';
import { X, Sparkles } from 'lucide-react';

export default function StoryModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-3xl bg-obsidian-900 border border-white/15 p-6 sm:p-8 shadow-2xl max-h-[85vh] overflow-y-auto no-scrollbar">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          aria-label="Close story modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Video / Visual Header */}
        <div className="relative rounded-2xl overflow-hidden aspect-[16/9] border border-white/10 mb-6 shadow-inner">
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
            alt="Ember Kitchen Fireplace"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/40 to-transparent flex items-end p-5">
            <span className="font-script text-2xl text-golden-400">
              The Art of Slow-Charred Excellence
            </span>
          </div>
        </div>

        {/* Text Story */}
        <div className="space-y-4 text-stone-300">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-tangerine-400" />
            <h3 className="font-serif text-2xl font-bold text-white">The Ember & Flavoro Heritage</h3>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[#D0C8BE]">
            Founded on the principle that the finest culinary experiences stem from natural flame, cold-pressed olive oils, and heritage spices, Flavoro transforms every meal into a sensory celebration.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-[#D0C8BE]">
            From our 24-hour slow marinades to our oak-fired brick hearths, every single plate honors centuries of traditional spice mastery while embracing modern gastronomy.
          </p>
          <div className="pt-2 flex items-center justify-between border-t border-white/10 text-xs text-stone-400">
            <span>Executive Culinary Director</span>
            <span className="font-brand text-base text-tangerine-400">Chef Arif Rahman</span>
          </div>
        </div>
      </div>
    </div>
  );
}
