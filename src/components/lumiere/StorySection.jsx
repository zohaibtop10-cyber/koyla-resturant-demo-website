import React from 'react';

// Minimalist line-art botanical leaf SVG flourish
function BotanicalFlourish({ className = "w-24 h-24" }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M15 85 C35 75, 55 55, 85 15" />
      <path d="M50 50 C40 38, 48 24, 62 26 C64 40, 52 48, 50 50 Z" />
      <path d="M68 32 C60 22, 66 12, 78 14 C80 26, 70 30, 68 32 Z" />
      <path d="M32 68 C22 58, 28 46, 42 48 C44 60, 34 66, 32 68 Z" />
      <path d="M42 60 C52 64, 58 76, 50 84 C40 84, 38 70, 42 60 Z" />
      <path d="M60 42 C70 46, 76 58, 68 66 C58 66, 56 52, 60 42 Z" />
    </svg>
  );
}

export default function StorySection({ cms }) {
  const storyCfg = cms?.homeSections?.brandStory || {};
  const accent = storyCfg.accentColor || cms?.themeColor || '#FF5500';
  return (
    <section className="relative bg-[#070504] text-white overflow-hidden py-20 px-6">
      {/* Top Thin Horizontal Gradient Divider */}
      <div className="max-w-5xl mx-auto h-px bg-gradient-to-r from-transparent via-[#FF5500]/40 to-transparent" />

      {/* Centered Story Container */}
      <div className="max-w-5xl mx-auto py-16 relative">
        {/* Botanical Corner Accents in Muted Dark Crimson */}
        <div className="absolute top-2 right-2 text-[#FF5500]/20 pointer-events-none transform rotate-12">
          <BotanicalFlourish className="w-24 h-24 sm:w-32 sm:h-32" />
        </div>
        <div className="absolute bottom-2 left-2 text-[#FF5500]/20 pointer-events-none transform -rotate-160">
          <BotanicalFlourish className="w-24 h-24 sm:w-32 sm:h-32" />
        </div>

        {/* Asymmetric 2-Column Split */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center relative z-10">
          
          {/* Left Column (5 Cols): Large Stacked Serif Heading */}
          <div className="md:col-span-5">
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#F8B12C] font-bold block mb-3">
              {storyCfg.badgeText || 'The Heritage of Flavoro'}
            </span>
            <h2 className="font-['Playfair_Display',serif] text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] text-white tracking-tight">
              {storyCfg.heading || 'A Story of Passion & Perfection'}
            </h2>
          </div>

          {/* Right Column (7 Cols): Two Refined Editorial Paragraphs */}
          <div className="md:col-span-7 space-y-5 text-neutral-300 text-sm sm:text-base leading-relaxed font-light">
            <p>
              {storyCfg.p1 || 'At Flavoro, dining transcends the ordinary meal. Born from an uncompromising reverence for culinary craftsmanship and culinary heritage, each service is choreographed to awaken the senses. From hand-selected local harvests to rare heritage spices, our kitchen operates as an artisan atelier where classical discipline merges with modern innovation.'}
            </p>
            <p>
              {storyCfg.p2 || 'Every vintage poured, every dish presented, and every detail of our ambient candlelit room is sculpted to create indelible memories. We believe true luxury lies not in pretension, but in the profound harmony of flavor, atmosphere, and heartfelt hospitality.'}
            </p>
            
            <div className="pt-2 flex items-center gap-6">
              <div>
                <span className="font-serif text-2xl font-bold text-white block">15+</span>
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Years of Craft</span>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div>
                <span className="font-serif text-2xl font-bold text-white block">3★</span>
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Michelin Mentorship</span>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div>
                <span className="font-serif text-2xl font-bold text-white block">100%</span>
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Organic Sourcing</span>
              </div>
            </div>

            {/* Artisanal Food Ingredients Heritage Strip */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { name: 'San Marzano DOP', origin: 'Campania, Italy', icon: '🍅', img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=150&q=80' },
                { name: 'Fior di Latte', origin: 'Caserta Artisan', icon: '🧀', img: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?auto=format&fit=crop&w=150&q=80' },
                { name: 'Cold-Pressed EVOO', origin: 'Tuscan Groves', icon: '🫒', img: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=150&q=80' },
                { name: 'Genovese Basil', origin: 'Mountain Valley', icon: '🌿', img: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=150&q=80' },
              ].map((ing) => (
                <div
                  key={ing.name}
                  className="bg-[#120F0D] border border-white/10 hover:border-[#FF5500]/40 rounded-xl p-2 flex items-center gap-2 group transition-all shadow"
                >
                  <img
                    src={ing.img}
                    alt={ing.name}
                    className="w-8 h-8 rounded-lg object-cover border border-white/10 group-hover:scale-105 transition-transform"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-white block truncate group-hover:text-[#FF5500] transition">
                      {ing.name}
                    </span>
                    <span className="text-[8.5px] text-neutral-400 block truncate">
                      {ing.origin}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Thin Horizontal Gradient Divider */}
      <div className="max-w-5xl mx-auto h-px bg-gradient-to-r from-transparent via-[#FF5500]/40 to-transparent" />
    </section>
  );
}
