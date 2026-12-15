import React from 'react';
import { Award, Compass, Sparkles } from 'lucide-react';

export default function HeadChefSection({ onOpenReserve }) {
  return (
    <section className="bg-[#070504] text-white py-20 px-6 relative overflow-hidden">
      <div className="max-w-5xl mx-auto relative z-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          
          {/* Left Column (5 Cols): High-Resolution Full-Color Chef Portrait */}
          <div className="md:col-span-5 relative flex justify-center">
            {/* Soft Radial Crimson Ambient Glow */}
            <div className="absolute inset-0 -m-8 rounded-full bg-[radial-gradient(circle,rgba(255,85,0,0.25)_0%,transparent_70%)] pointer-events-none -z-0" />

            {/* Chef Portrait Container */}
            <div className="relative w-64 sm:w-72 md:w-80 h-96 sm:h-[430px] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.9)] border border-white/10 group">
              <img
                src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=85"
                alt="Head Chef Jean-Luc Martin"
                className="w-full h-full object-cover object-top filter brightness-105 contrast-105 group-hover:scale-105 transition-transform duration-700"
              />

              {/* Bottom Linear Gradient Mask to Feather Seamlessly into Canvas */}
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#070504] via-[#070504]/70 to-transparent pointer-events-none" />

              {/* Subtle Master Chef Badge */}
              <div className="absolute bottom-4 left-4 right-4 text-center z-10">
                <span className="bg-gradient-to-r from-[#FF5500] to-[#E64A00] text-white text-[10px] font-bold uppercase tracking-widest px-3.5 py-1 rounded-full shadow-lg border border-[#F8B12C]/40">
                  Executive Chef
                </span>
              </div>
            </div>
          </div>

          {/* Right Column (7 Cols): Headings, Pointer Line & Biography */}
          <div className="md:col-span-7 relative">
            
            {/* Upper Heading */}
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#F8B12C] font-bold block mb-2">
              Culinary Visionary
            </span>
            <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight mb-8">
              Meet Our Head Chef
            </h2>

            {/* Signature Angled Pointer Line Container (Desktop md+) */}
            <div className="relative">
              {/* SVG Connector line extending from chef shoulder area to chef title */}
              <svg
                className="hidden md:block absolute -left-20 top-3 w-20 h-16 pointer-events-none"
                viewBox="0 0 80 60"
                fill="none"
              >
                {/* Thin angled line stroke */}
                <path
                  d="M0 45 L50 20 L76 20"
                  stroke="#FF5500"
                  strokeWidth="1.5"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                />
                {/* Glowing red dot endpoint */}
                <circle cx="76" cy="20" r="3" fill="#FF5500" />
                <circle cx="76" cy="20" r="5" stroke="#FF5500" strokeWidth="1" strokeOpacity="0.4" />
              </svg>

              {/* Chef Name */}
              <h3 className="text-2xl md:text-3xl font-['Playfair_Display',serif] font-bold text-white">
                Jean-Luc Martin
              </h3>

              {/* Experience Subtitle */}
              <p className="text-sm font-medium tracking-wide text-[#FF5500] mt-1 mb-4 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#F8B12C]" />
                <span>20+ Years of Culinary Excellence</span>
              </p>

              {/* Short Bio */}
              <p className="text-neutral-300 text-sm md:text-base leading-relaxed max-w-md font-light">
                Trained under triple Michelin-starred luminaries in Paris and Lyon, Chef Jean-Luc Martin orchestrates each seasonal tasting menu with architectural precision. His culinary philosophy honors the purity of seasonal ingredients elevated through flame, reduction, and artistic balance.
              </p>

              {/* Accreditations Row */}
              <div className="grid grid-cols-2 gap-4 pt-6 mt-6 border-t border-white/10 max-w-md">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-neutral-400 block">
                    Alma Mater
                  </span>
                  <span className="font-serif text-sm font-bold text-white">
                    Institut Paul Bocuse, Lyon
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-neutral-400 block">
                    Specialty
                  </span>
                  <span className="font-serif text-sm font-bold text-white">
                    Contemporary Haute Cuisine
                  </span>
                </div>
              </div>

              {/* CTA Button */}
              {onOpenReserve && (
                <div className="pt-6">
                  <button
                    onClick={onOpenReserve}
                    className="px-6 py-2.5 rounded-full bg-[#FF5500]/15 hover:bg-[#FF5500] text-[#FF5500] hover:text-black border border-[#FF5500]/40 text-xs font-semibold tracking-wider uppercase transition-all shadow-[0_4px_15px_rgba(255,85,0,0.25)] cursor-pointer"
                  >
                    Dine With Chef Jean-Luc
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
