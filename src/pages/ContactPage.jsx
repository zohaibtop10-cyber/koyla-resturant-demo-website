import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Calendar, Users, Check, ChevronDown, Sparkles, Send, ShieldCheck, HeartHandshake } from 'lucide-react';
import { sound } from '../utils/audio';

const FAQS = [
  {
    q: 'What is the dress code at Flavoro?',
    a: 'Smart casual to elegant evening attire. We kindly ask our guests to refrain from athletic gym wear, flip-flops, or beachwear during evening dinner services.',
  },
  {
    q: 'Do you offer complimentary valet parking?',
    a: 'Yes, complimentary secure valet parking is provided for all dining and event guests directly at our main driveway on Evergreen Promenade.',
  },
  {
    q: 'Can you accommodate severe food allergies or gluten-free diets?',
    a: 'Absolutely. Please inform us during table booking or inform your table captain upon arrival. We offer certified gluten-friendly sourdough pizzas and dairy-free mozzarella substitutes prepared in segregated prep bowls.',
  },
  {
    q: 'What is the reservation cancellation policy?',
    a: 'Table bookings can be modified or canceled with zero penalty up to 2 hours before the scheduled time. For Chef’s Counter and private salon buyouts of 8+ guests, 24 hours notice is kindly requested.',
  },
  {
    q: 'Are children and families welcome?',
    a: 'Warmly! We provide handcrafted artisan kid-friendly mini pizzas, high chairs, and custom fresh fruit coolers for younger family members.',
  },
];

export default function ContactPage({ onNavigateHome, onOpenBooking, cms }) {
  const pg = cms?.pages?.contactPage || {};
  const [bookingState, setBookingState] = useState({
    name: '',
    phone: '',
    guests: '2',
    date: new Date().toISOString().split('T')[0],
    time: '19:30',
    seating: 'main',
    notes: '',
  });

  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmitBooking = (e) => {
    e.preventDefault();
    sound.playChime();
    setBookingConfirmed(true);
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
            <span>{pg.heroBadge || 'Concierge & Reservations'}</span>
            <span className="w-8 h-px bg-[#FF5500]/40" />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white">
            {pg.heroTitle || 'Reserve Your Table & Connect'}
          </h1>

          <p className="text-sm md:text-base text-white/70 max-w-2xl mx-auto font-light leading-relaxed">
            {pg.heroSubtitle || 'Experience the culinary artistry of Flavoro in person. Reserve your preferred seating, arrange private transport, or reach our dining concierge.'}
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
            <span className="text-[#FF5500]">Contact & Booking</span>
          </div>
        </div>
      </section>

      {/* 2. Interactive Reservation Engine & Concierge Cards */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Direct Table Booking Form */}
          <div className="lg:col-span-7 bg-[#120F0D] border border-white/[0.08] rounded-3xl p-8 sm:p-10 shadow-2xl relative">
            <div className="flex items-center justify-between pb-6 border-b border-white/[0.06] mb-6">
              <div>
                <h3 className="font-serif font-bold text-2xl text-white">Direct Table Reservation</h3>
                <p className="text-xs text-white/50 mt-1">Instant confirmation • No booking deposits required</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-[11px] font-bold uppercase tracking-wider border border-[#FF5500]/20">
                Live Tables Available
              </span>
            </div>

            {bookingConfirmed ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-[#FF5500]/20 border border-[#FF5500] text-[#FF5500] flex items-center justify-center mx-auto shadow-xl">
                  <Check className="w-8 h-8" />
                </div>
                <h4 className="font-serif font-bold text-2xl text-white">Table Reserved Successfully!</h4>
                <p className="text-sm text-white/70 max-w-md mx-auto leading-relaxed">
                  Thank you, <strong className="text-white">{bookingState.name || 'Guest'}</strong>! Your table for <strong className="text-[#FF5500]">{bookingState.guests} Guests</strong> on <strong className="text-white">{bookingState.date}</strong> at <strong className="text-white">{bookingState.time}</strong> is locked.
                </p>
                <p className="text-xs text-white/40 font-mono">A confirmation SMS and calendar invite has been dispatched.</p>
                <button
                  onClick={() => setBookingConfirmed(false)}
                  className="px-6 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Book Another Table
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmitBooking} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2">Guest Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alexander Vance"
                      value={bookingState.name}
                      onChange={(e) => setBookingState({ ...bookingState, name: e.target.value })}
                      className="w-full bg-black/60 border border-white/15 rounded-xl py-3 px-4 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF5500]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2">Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="+92 300 1234567"
                      value={bookingState.phone}
                      onChange={(e) => setBookingState({ ...bookingState, phone: e.target.value })}
                      className="w-full bg-black/60 border border-white/15 rounded-xl py-3 px-4 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF5500]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2">Party Size</label>
                    <select
                      value={bookingState.guests}
                      onChange={(e) => setBookingState({ ...bookingState, guests: e.target.value })}
                      className="w-full bg-black/60 border border-white/15 rounded-xl py-3 px-3 text-xs text-white focus:outline-none focus:border-[#FF5500]"
                    >
                      <option value="1">1 Guest (Solo Dining)</option>
                      <option value="2">2 Guests (Couple)</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                      <option value="6">6 Guests</option>
                      <option value="8">8 Guests (Large Table)</option>
                      <option value="12">12+ Guests (Private Area)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2">Dining Date</label>
                    <input
                      type="date"
                      value={bookingState.date}
                      onChange={(e) => setBookingState({ ...bookingState, date: e.target.value })}
                      className="w-full bg-black/60 border border-white/15 rounded-xl py-3 px-3 text-xs text-white focus:outline-none focus:border-[#FF5500]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2">Time Slot</label>
                    <select
                      value={bookingState.time}
                      onChange={(e) => setBookingState({ ...bookingState, time: e.target.value })}
                      className="w-full bg-black/60 border border-white/15 rounded-xl py-3 px-3 text-xs text-white focus:outline-none focus:border-[#FF5500]"
                    >
                      <option value="13:00">1:00 PM (Lunch)</option>
                      <option value="14:30">2:30 PM (Afternoon)</option>
                      <option value="18:30">6:30 PM (Early Dinner)</option>
                      <option value="19:30">7:30 PM (Prime Dinner)</option>
                      <option value="20:30">8:30 PM (Peak Service)</option>
                      <option value="21:45">9:45 PM (Late Evening)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2">Preferred Ambience</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'main', label: 'Main Hall' },
                      { id: 'booth', label: 'Velvet Booth' },
                      { id: 'hearth', label: "Chef's Hearth" },
                      { id: 'terrace', label: 'Open Terrace' },
                    ].map((seat) => (
                      <button
                        type="button"
                        key={seat.id}
                        onClick={() => {
                          sound.playPop();
                          setBookingState({ ...bookingState, seating: seat.id });
                        }}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                          bookingState.seating === seat.id
                            ? 'bg-[#FF5500] text-black border-[#FF5500]'
                            : 'bg-black/40 text-white/70 border-white/10 hover:border-white/20'
                        }`}
                      >
                        {seat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-white/60 font-semibold mb-2">Dietary or Celebration Notes (Optional)</label>
                  <textarea
                    rows="2"
                    placeholder="e.g. Celebrating 5th Wedding Anniversary, 1 guest has shellfish allergy..."
                    value={bookingState.notes}
                    onChange={(e) => setBookingState({ ...bookingState, notes: e.target.value })}
                    className="w-full bg-black/60 border border-white/15 rounded-xl py-2.5 px-4 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF5500]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all shadow-xl shadow-[#FF5500]/20 flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Confirm Table Reservation</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Contact Details, Hours & Concierge */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-8 space-y-6">
              <h3 className="font-serif font-bold text-2xl text-white">Direct Concierge</h3>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FF5500]/10 border border-[#FF5500]/20 flex items-center justify-center text-[#FF5500] shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">Sanctuary Address</p>
                    <p className="text-sm font-medium text-white mt-0.5">742 Evergreen Promenade, Culinary District</p>
                    <p className="text-xs text-white/50">Multan, Punjab, Pakistan</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FF5500]/10 border border-[#FF5500]/20 flex items-center justify-center text-[#FF5500] shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">VIP Hotline & Booking</p>
                    <p className="text-sm font-medium text-white mt-0.5">+92 (061) 884-2910</p>
                    <p className="text-xs text-white/50">+92 (300) 555-FLVR (3587)</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FF5500]/10 border border-[#FF5500]/20 flex items-center justify-center text-[#FF5500] shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">Concierge & Events</p>
                    <p className="text-sm font-medium text-white mt-0.5">concierge@flavoro.com</p>
                    <p className="text-xs text-white/50">events@flavoro.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FF5500]/10 border border-[#FF5500]/20 flex items-center justify-center text-[#FF5500] shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">Service Hours</p>
                    <p className="text-sm font-medium text-white mt-0.5">Mon – Thu: 12:00 PM – 11:30 PM</p>
                    <p className="text-xs text-[#FF5500] font-semibold">Fri – Sun: 12:00 PM – 01:00 AM (Late Hearth)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dark Styled Map Card */}
            <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 relative overflow-hidden group">
              <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden relative border border-white/10 bg-black">
                {/* Styled atmospheric map placeholder */}
                <div className="absolute inset-0 bg-[#0d0d0f] flex items-center justify-center p-6 text-center">
                  <div className="space-y-2">
                    <MapPin className="w-8 h-8 text-[#FF5500] mx-auto animate-bounce" />
                    <p className="font-serif font-bold text-white text-base">Flavoro Wood-Fired Sanctuary</p>
                    <p className="text-[11px] text-white/50">Culinary District • Valet Entrance on Promenade</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Frequently Asked Questions Accordion */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">Guest Advisory</span>
          <h2 className="text-3xl font-serif font-bold text-white">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-[#120F0D] border border-white/[0.08] rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => {
                    sound.playPop();
                    setOpenFaq(isOpen ? null : idx);
                  }}
                  className="w-full py-4 px-6 flex items-center justify-between text-left hover:text-[#FF5500] transition-colors"
                >
                  <span className="font-serif font-semibold text-base text-white">{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#FF5500]' : 'text-white/40'}`} />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-6 pb-5 text-xs sm:text-sm text-white/60 leading-relaxed border-t border-white/[0.04] pt-3"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
