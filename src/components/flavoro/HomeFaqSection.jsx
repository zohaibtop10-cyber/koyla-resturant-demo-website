import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle, Phone, Calendar, ArrowRight } from 'lucide-react';
import { sound } from '../../utils/audio';

const HOME_FAQS = [
  {
    q: 'What makes Flavoro wood-fired sourdough crust so unique?',
    a: 'Every pizza crust begins with our 15-year heirloom sourdough mother culture. We ferment our dough for 48 hours at controlled temperature, breaking down complex starches into aromatic sugars. Baked in our domed stone hearth at 800°F for just 90 seconds, the result is an airy, digestible honeycomb crust with exquisite blistered char.',
  },
  {
    q: 'Do I need to reserve a table in advance?',
    a: 'While we warmly welcome walk-in diners at our lounge and main dining room, we strongly recommend booking in advance for Friday to Sunday dinners and for our exclusive 8-Seat Chef’s Counter. You can reserve instantly online in under 30 seconds with zero deposit.',
  },
  {
    q: 'Are your meats Halal certified and how do you handle allergens?',
    a: 'All our poultry, beef, and lamb are 100% certified Halal from audited local ethical farms. We maintain strict segregation for allergies, offering certified gluten-friendly sourdough bases and lactose-free artisanal fior di latte upon request.',
  },
  {
    q: 'Is valet parking available at Flavoro?',
    a: 'Yes, complimentary secure valet parking is provided directly at our driveway entrance on Evergreen Promenade throughout lunch and evening services.',
  },
  {
    q: 'Can Flavoro host private anniversary celebrations or corporate dinners?',
    a: 'Certainly. We offer two dedicated private dining spaces: The Hearth Hall (accommodating up to 120 guests with private open kitchen view) and The Cellar Salon (intimate, acoustically secluded dining for up to 24 guests). Inquire with our concierge desk anytime.',
  },
  {
    q: 'What is the restaurant dress code?',
    a: 'Smart casual to elegant evening attire. We ask diners to avoid athletic gym apparel, flip-flops, or beachwear during dinner service.',
  },
];

export default function HomeFaqSection({ onOpenBooking, onNavigateContact, cms }) {
  const [openIdx, setOpenIdx] = useState(0);
  const faqCfg = cms?.homeSections?.faqSection || {};
  const faqsList = (faqCfg.faqs && faqCfg.faqs.length > 0) ? faqCfg.faqs : HOME_FAQS;
  const accent = faqCfg.accentColor || cms?.themeColor || '#FF5500';

  const toggle = (idx) => {
    sound.playPop();
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-[#070504] border-t border-white/[0.06] select-none overflow-hidden">
      {/* Background Soft Amber Radial Glow */}
      <div className="absolute top-1/2 right-1/4 w-[600px] h-[400px] bg-[radial-gradient(ellipse,rgba(255,85,0,0.05)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10 space-y-12">
        {/* Header Block */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-xs font-semibold tracking-wider uppercase border border-[#FF5500]/20">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{faqCfg.badgeText || 'Guest Information & Inquiries'}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-white tracking-tight leading-tight">
            {faqCfg.heading || 'Frequently Asked Questions'}
          </h2>

          <p className="text-xs sm:text-sm text-white/60 max-w-lg mx-auto font-light leading-relaxed">
            {faqCfg.subtitle || 'Everything you need to know about our wood-fired hearth, table reservations, parking, and dining etiquette.'}
          </p>
        </div>

        {/* Accordion Stack */}
        <div className="space-y-3">
          {faqsList.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/35 rounded-2xl overflow-hidden transition-all duration-300 shadow-md"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full py-4 sm:py-5 px-6 flex items-center justify-between text-left transition-colors cursor-pointer"
                >
                  <span className="font-serif font-bold text-sm sm:text-base text-white pr-4 leading-snug">
                    {faq.q}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-all duration-300 ${
                      isOpen
                        ? 'bg-[#FF5500] text-black border-[#FF5500]'
                        : 'bg-white/[0.04] text-white/60 border-white/10'
                    }`}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="px-6 pb-5 text-xs sm:text-sm text-white/70 font-light leading-relaxed border-t border-white/[0.04] pt-3"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Bottom Concierge Assistance Strip */}
        <div className="bg-[#120F0D]/80 border border-white/[0.08] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h4 className="font-serif font-bold text-base text-white">Have a specific dining inquiry?</h4>
            <p className="text-xs text-white/50 mt-0.5">Our dining concierge is on duty daily from 11:30 AM to 11:30 PM.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sound.playPop();
                if (onOpenBooking) onOpenBooking();
              }}
              style={{ backgroundColor: accent }}
              className="px-5 py-2.5 rounded-xl text-black font-bold text-xs uppercase tracking-wider transition-all shadow-md"
            >
              {faqCfg.ctaBtnText || 'Book a Table'}
            </button>
            <button
              onClick={() => {
                sound.playPop();
                if (onNavigateContact) onNavigateContact();
              }}
              className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-white text-xs font-semibold uppercase tracking-wider transition-all border border-white/10"
            >
              {faqCfg.contactBtnText || 'Contact Concierge'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
