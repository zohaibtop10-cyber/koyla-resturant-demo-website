import React from 'react';
import { X } from 'lucide-react';

export default function InfoModal({ type, isOpen, onClose }) {
  if (!isOpen || !type) return null;

  let eyebrow = 'Flavoro Journal';
  let title = 'Information';
  let content = null;

  if (type === 'gallery') {
    eyebrow = 'Visual Feast';
    title = 'Flavoro Gallery';
    const photos = [
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
    ];
    content = (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {photos.map((src, i) => (
          <div
            key={i}
            className="rounded-2xl overflow-hidden aspect-[4/3] border border-white/10 group shadow-md"
          >
            <img
              src={src}
              alt={`Flavoro Gallery ${i + 1}`}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          </div>
        ))}
      </div>
    );
  } else if (type === 'chef') {
    eyebrow = 'Culinary Masters';
    title = 'Meet Our Head Chefs';
    content = (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-obsidian-850 border border-white/10 p-5 flex gap-4 items-center">
          <img
            src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=300&q=80"
            alt="Chef Arif Rahman"
            className="w-20 h-20 rounded-2xl object-cover border-2 border-tangerine-500/60 shrink-0"
          />
          <div>
            <h4 className="font-serif text-lg font-bold text-white">Chef Arif Rahman</h4>
            <p className="text-xs text-tangerine-400 font-semibold">Executive Grill & Heritage Chef</p>
            <p className="text-xs text-[#CFC8C0] mt-1.5">
              18 years crafting flame-roasted signatures and royal Bangladeshi biryanis.
            </p>
          </div>
        </div>
        <div className="rounded-2xl bg-obsidian-850 border border-white/10 p-5 flex gap-4 items-center">
          <img
            src="https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=300&q=80"
            alt="Chef Nadia Karim"
            className="w-20 h-20 rounded-2xl object-cover border-2 border-golden-500/60 shrink-0"
          />
          <div>
            <h4 className="font-serif text-lg font-bold text-white">Chef Nadia Karim</h4>
            <p className="text-xs text-golden-400 font-semibold">Artisan Pasta & Patisserie Lead</p>
            <p className="text-xs text-[#CFC8C0] mt-1.5">
              Master of hand-made sauces, wood-fired doughs, and decadent desserts.
            </p>
          </div>
        </div>
      </div>
    );
  } else if (type === 'privacy' || type === 'terms') {
    eyebrow = 'Legal Policy';
    title = type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions';
    content = (
      <div className="space-y-4 text-xs sm:text-sm text-[#D0C8BE] leading-relaxed">
        <p>
          At Flavoro Restaurant, we are committed to respecting your privacy, protecting your personal reservations, and ensuring an unforgettable and secure dining journey.
        </p>
        <p>
          All reservations, delivery coordinates, and payment preferences are encrypted and processed through industry-standard protocols.
        </p>
      </div>
    );
  } else {
    // Blog
    eyebrow = 'Flavoro Journal';
    title = 'Latest Culinary Stories';
    content = (
      <div className="space-y-4">
        <article className="p-4 rounded-2xl bg-obsidian-850 border border-white/10">
          <span className="text-[11px] font-bold uppercase text-tangerine-400">Kitchen Secrets</span>
          <h4 className="font-serif text-lg font-bold text-white mt-1">
            How We Char-Grill Our Signature Herb Chicken to Perfection
          </h4>
          <p className="text-xs text-[#CFC8C0] mt-1.5 leading-relaxed">
            A 24-hour rosemary, smoked paprika, and cold-pressed olive oil marinade locks in tenderness before meeting glowing oak embers.
          </p>
        </article>
        <article className="p-4 rounded-2xl bg-obsidian-850 border border-white/10">
          <span className="text-[11px] font-bold uppercase text-golden-400">Behind the Spice</span>
          <h4 className="font-serif text-lg font-bold text-white mt-1">
            Blending Traditional Bangladeshi Spices with Modern Plating
          </h4>
          <p className="text-xs text-[#CFC8C0] mt-1.5 leading-relaxed">
            Discover how freshly toasted cardamom, saffron, and mustard oil elevate our Jodhpur Palace tasting menu.
          </p>
        </article>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl rounded-3xl bg-obsidian-900 border border-white/15 p-6 sm:p-8 shadow-2xl max-h-[85vh] overflow-y-auto no-scrollbar">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div>
            <span className="font-script text-lg text-tangerine-400">{eyebrow}</span>
            <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-white">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label="Close info modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Body */}
        <div>{content}</div>
      </div>
    </div>
  );
}
