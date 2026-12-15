import React, { useState } from 'react';
import { X, Calendar, Users, Clock, Sparkles, CheckCircle2 } from 'lucide-react';
import { sound } from '../utils/audio';

export default function ReservationModal({ isOpen, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    guests: '2 Guests',
    date: '2026-11-25',
    time: '19:30',
    occasion: 'Dinner',
    notes: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    sound.playChime();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/85 backdrop-blur-md"
        onClick={() => {
          sound.playPop();
          onClose();
        }}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-[#111118] border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden z-10 text-white animate-in fade-in zoom-in-95 duration-200">
        {/* Decorative top bar */}
        <div className="h-2 w-full bg-gradient-to-r from-red-600 via-amber-500 to-orange-500" />

        <div className="p-6 md:p-8">
          <button 
            onClick={() => {
              sound.playPop();
              onClose();
            }}
            className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>

          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <CheckCircle2 size={38} />
              </div>
              <h3 className="font-serif text-3xl font-bold text-amber-400">Reservation Confirmed!</h3>
              <p className="text-sm text-gray-300 max-w-sm mx-auto font-light leading-relaxed">
                Thank you, <span className="text-white font-semibold">{formData.name || 'Valued Guest'}</span>! Your VIP table reservation has been recorded and confirmed.
              </p>
              <div className="bg-[#181824] p-4 rounded-2xl border border-white/5 text-xs text-gray-300 inline-block text-left space-y-1.5 shadow-inner">
                <div>📅 <strong className="text-white">Date:</strong> {formData.date} at {formData.time}</div>
                <div>👥 <strong className="text-white">Party:</strong> {formData.guests}</div>
                <div>🍷 <strong className="text-white">Occasion:</strong> {formData.occasion}</div>
              </div>
              <div>
                <button
                  onClick={() => { 
                    sound.playPop();
                    setSubmitted(false); 
                    onClose(); 
                  }}
                  className="mt-4 px-8 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6 text-center">
                <span className="text-[10px] uppercase tracking-[0.3em] text-amber-500 font-bold block">
                  VIP Dining Experience
                </span>
                <h3 className="font-serif text-3xl font-black text-white mt-1">Book Your Table</h3>
                <p className="text-xs text-gray-400 mt-1">Experience authentic culinary mastery with us</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Full Name</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#191924] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Phone Number</label>
                    <input
                      required
                      type="tel"
                      placeholder="+92 300 0000000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-[#191924] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Party Size</label>
                    <div className="relative">
                      <select
                        value={formData.guests}
                        onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                        className="w-full bg-[#191924] border border-white/10 rounded-xl px-3.5 py-3 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500 appearance-none cursor-pointer"
                      >
                        <option>1 Guest</option>
                        <option>2 Guests</option>
                        <option>3-4 Guests</option>
                        <option>5-8 Guests</option>
                        <option>10+ VIP Group</option>
                      </select>
                      <Users size={14} className="absolute right-3.5 top-3.5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Date</label>
                    <div className="relative">
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full bg-[#191924] border border-white/10 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Time</label>
                    <div className="relative">
                      <select
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="w-full bg-[#191924] border border-white/10 rounded-xl px-3.5 py-3 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500 appearance-none cursor-pointer"
                      >
                        <option value="18:00">06:00 PM</option>
                        <option value="19:00">07:00 PM</option>
                        <option value="19:30">07:30 PM</option>
                        <option value="20:00">08:00 PM</option>
                        <option value="21:00">09:00 PM</option>
                        <option value="22:00">10:00 PM</option>
                      </select>
                      <Clock size={14} className="absolute right-3.5 top-3.5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Special Occasion / Request</label>
                  <textarea
                    rows="2"
                    placeholder="e.g. Birthday celebration, window seating, anniversary flowers..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-[#191924] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 hover:from-orange-400 hover:to-amber-400 text-black font-black uppercase tracking-wider rounded-xl text-xs flex items-center justify-center gap-2 shadow-xl shadow-orange-500/30 transition-all cursor-pointer transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Sparkles size={16} />
                  <span>Confirm Table Reservation</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
