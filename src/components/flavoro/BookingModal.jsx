import React, { useState, useMemo, useEffect } from 'react';
import { X, CheckCircle2, Users, Clock, Calendar, Sparkles, UtensilsCrossed, MessageSquare } from 'lucide-react';
import {
  saveReservation,
  getTablesCatalog,
  getReservations,
  getOwnerSettings,
  hydrateFromSyncServer,
} from '../../services/restaurantStore';
import { sound } from '../../utils/audio';

const LUNCH_SLOTS = ['12:30 PM', '1:30 PM', '2:30 PM', '3:30 PM'];
const DINNER_SLOTS = ['6:00 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:30 PM', '10:30 PM', '11:30 PM'];
const DURATIONS = ['1 Hr', '1.5 Hrs', '2 Hrs', '3 Hrs'];
const OCCASIONS = ['Casual Dining', 'Family Dinner', 'Birthday Celebration', 'Anniversary', 'Business Meeting'];

export default function BookingModal({ isOpen, onClose, onBookingSuccess }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [partySize, setPartySize] = useState(4);
  const [serviceShift, setServiceShift] = useState('dinner'); // 'lunch' | 'dinner'
  const [time, setTime] = useState('8:00 PM');
  const [duration, setDuration] = useState('1.5 Hrs');
  const [zone, setZone] = useState('All Zones');
  const [selectedTableId, setSelectedTableId] = useState(''); // '' = Auto-assign best table
  const [occasion, setOccasion] = useState('Family Dinner');
  const [specialRequest, setSpecialRequest] = useState('');
  const [tablesCatalog, setTablesCatalog] = useState(() => getTablesCatalog());
  const [existingReservations, setExistingReservations] = useState(() => getReservations());
  const [ownerSettings, setOwnerSettings] = useState(() => getOwnerSettings());
  const [confirmedData, setConfirmedData] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    hydrateFromSyncServer();
    setTablesCatalog(getTablesCatalog());
    setExistingReservations(getReservations());
    setOwnerSettings(getOwnerSettings());
  }, [isOpen]);

  const zones = useMemo(() => {
    const unique = Array.from(new Set(tablesCatalog.map((t) => t.zone).filter(Boolean)));
    return ['All Zones', ...unique];
  }, [tablesCatalog]);

  const busyTableIds = useMemo(() => {
    return new Set(
      existingReservations
        .filter(
          (r) =>
            r.date === date &&
            r.time === time &&
            r.status !== 'cancelled' &&
            r.status !== 'completed'
        )
        .map((r) => Number(r.tableNumber))
    );
  }, [existingReservations, date, time]);

  const availableTables = useMemo(() => {
    return tablesCatalog.filter((t) => {
      if (zone !== 'All Zones' && t.zone !== zone) return false;
      return true;
    });
  }, [tablesCatalog, zone]);

  if (!isOpen) return null;

  const activeSlots = serviceShift === 'lunch' ? LUNCH_SLOTS : DINNER_SLOTS;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    sound.playChime();

    const saved = saveReservation({
      name: name.trim(),
      phone: phone.trim(),
      date,
      guests: Number(partySize) || 2,
      time,
      duration,
      seatingArea: zone === 'All Zones' ? 'Main Dining Hall' : zone,
      tableNumber: selectedTableId ? Number(selectedTableId) : null,
      occasion,
      specialRequests: specialRequest.trim() || `${occasion} • Web Reservation`,
    });

    const confirmPayload = {
      ...saved,
      idCode: saved.id,
      seat: saved.zone,
    };

    setConfirmedData(confirmPayload);
    if (onBookingSuccess) {
      onBookingSuccess(confirmPayload);
    }
  };

  const handleReset = () => {
    setConfirmedData(null);
    setName('');
    setPhone('');
    setSpecialRequest('');
    setSelectedTableId('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl bg-obsidian-900 border border-white/15 p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto no-scrollbar">
        {/* Close Button */}
        <button
          onClick={handleReset}
          className="absolute top-5 right-5 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          aria-label="Close booking modal"
        >
          <X className="w-5 h-5" />
        </button>

        {!confirmedData ? (
          <div>
            {/* Header */}
            <div className="space-y-1 mb-6">
              <span className="font-script text-xl text-tangerine-400">Flavoro Dining Experience</span>
              <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-white">Reserve Your Table</h3>
              <p className="text-xs text-[#CFC8C0]">
                Choose your date, lunch or dinner time slot, preferred seating zone, exact table, occasion & special requests.
              </p>
            </div>

            {ownerSettings && ownerSettings.acceptTableBookings === false ? (
              <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/35 text-center space-y-3">
                <p className="text-sm font-bold text-amber-300">Online Table Reservations Are Temporarily Paused</p>
                <p className="text-xs text-stone-300">
                  {ownerSettings.maintenanceNotice || 'Please call our reception desk directly for immediate seating availability.'}
                </p>
                {ownerSettings.ownerNotificationPhone && (
                  <p className="text-xs font-mono text-tangerine-400 font-bold">
                    Call Desk: {ownerSettings.ownerNotificationPhone}
                  </p>
                )}
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Guest Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Hamza Tariq"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-850 border border-white/15 focus:border-tangerine-500 text-sm text-white placeholder-stone-500 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-300 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +92 300 1234567"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-850 border border-white/15 focus:border-tangerine-500 text-sm text-white font-mono placeholder-stone-500 outline-none transition"
                  />
                </div>
              </div>

              {/* Date, Guest Counter & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-300 mb-1">
                    <Calendar className="w-3.5 h-3.5 text-tangerine-400" />
                    <span>Date *</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-obsidian-850 border border-white/15 focus:border-tangerine-500 text-xs text-white outline-none transition"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-300 mb-1">
                    <Users className="w-3.5 h-3.5 text-tangerine-400" />
                    <span>Guests Count</span>
                  </label>
                  <div className="flex items-center justify-between bg-obsidian-850 border border-white/15 rounded-xl px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setPartySize((p) => Math.max(1, p - 1))}
                      className="w-8 h-7 rounded-lg bg-white/10 hover:bg-tangerine-500 hover:text-black font-bold text-sm cursor-pointer"
                    >
                      −
                    </button>
                    <span className="font-mono font-bold text-sm text-white">{partySize} Guests</span>
                    <button
                      type="button"
                      onClick={() => setPartySize((p) => Math.min(30, p + 1))}
                      className="w-8 h-7 rounded-lg bg-white/10 hover:bg-tangerine-500 hover:text-black font-bold text-sm cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-300 mb-1">
                    <Clock className="w-3.5 h-3.5 text-tangerine-400" />
                    <span>Stay Duration</span>
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-obsidian-850 border border-white/15 focus:border-tangerine-500 text-xs text-white outline-none"
                  >
                    {DURATIONS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Service Shift & Time Slots */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-stone-300">Select Dining Time *</label>
                  <div className="flex items-center gap-1.5 bg-obsidian-850 p-1 rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        setServiceShift('lunch');
                        setTime(LUNCH_SLOTS[1]);
                      }}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        serviceShift === 'lunch' ? 'bg-tangerine-500 text-obsidian-950' : 'text-white/60 hover:text-white'
                      }`}
                    >
                      Lunch
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setServiceShift('dinner');
                        setTime(DINNER_SLOTS[3]);
                      }}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        serviceShift === 'dinner' ? 'bg-tangerine-500 text-obsidian-950' : 'text-white/60 hover:text-white'
                      }`}
                    >
                      Dinner
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {activeSlots.map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setTime(t)}
                      className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        time === t
                          ? 'border-tangerine-500 bg-tangerine-500 text-obsidian-950 shadow-orange-sm'
                          : 'border-white/15 bg-obsidian-850 text-stone-300 hover:border-tangerine-500'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Seating Zone & Specific Table Picker */}
              <div className="space-y-2.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-stone-300">
                  <UtensilsCrossed className="w-3.5 h-3.5 text-tangerine-400" />
                  <span>Seating Zone & Preferred Table</span>
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {zones.map((z) => (
                    <button
                      type="button"
                      key={z}
                      onClick={() => {
                        setZone(z);
                        setSelectedTableId('');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                        zone === z
                          ? 'border-golden-500 bg-golden-500/20 text-golden-400'
                          : 'border-white/10 bg-obsidian-850 text-stone-300 hover:border-white/30'
                      }`}
                    >
                      {z}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-36 overflow-y-auto pr-1">
                  <button
                    type="button"
                    onClick={() => setSelectedTableId('')}
                    className={`p-2 rounded-xl border text-left text-[11px] cursor-pointer transition ${
                      selectedTableId === ''
                        ? 'border-tangerine-500 bg-tangerine-500/15 text-white'
                        : 'border-white/10 bg-obsidian-850 text-white/70 hover:border-white/25'
                    }`}
                  >
                    <span className="font-bold block">Best Available</span>
                    <span className="text-[10px] text-emerald-400">Auto-match for {partySize}</span>
                  </button>

                  {availableTables.map((t) => {
                    const isBusy = busyTableIds.has(Number(t.id));
                    const isSmall = Number(t.seats) < Number(partySize);
                    const isChosen = String(selectedTableId) === String(t.id);
                    return (
                      <button
                        type="button"
                        key={t.id}
                        disabled={isBusy}
                        onClick={() => setSelectedTableId(String(t.id))}
                        className={`p-2 rounded-xl border text-left text-[11px] transition ${
                          isBusy
                            ? 'border-red-500/25 bg-red-500/10 text-white/35 cursor-not-allowed'
                            : isChosen
                            ? 'border-tangerine-500 bg-tangerine-500/20 text-white cursor-pointer'
                            : 'border-white/10 bg-obsidian-850 text-white/80 hover:border-tangerine-500/60 cursor-pointer'
                        }`}
                      >
                        <span className="font-bold block">{t.name} ({t.seats}p)</span>
                        <span className={`text-[9px] block truncate ${isBusy ? 'text-red-400' : isSmall ? 'text-amber-300' : 'text-emerald-400'}`}>
                          {isBusy ? 'Booked at slot' : isSmall ? 'Tight fit' : t.position || t.zone}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Occasion & Special Request */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-300 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-golden-400" />
                    <span>Occasion</span>
                  </label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-850 border border-white/15 focus:border-tangerine-500 text-xs text-white outline-none"
                  >
                    {OCCASIONS.map((occ) => (
                      <option key={occ} value={occ}>{occ}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-300 mb-1">
                    <MessageSquare className="w-3.5 h-3.5 text-tangerine-400" />
                    <span>Special Request / Setup Note</span>
                  </label>
                  <input
                    type="text"
                    value={specialRequest}
                    onChange={(e) => setSpecialRequest(e.target.value)}
                    placeholder="High chair, window booth, birthday cake..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-850 border border-white/15 focus:border-tangerine-500 text-xs text-white placeholder-stone-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="btn-shine w-full py-3.5 rounded-2xl bg-gradient-to-r from-tangerine-500 to-tangerine-600 hover:from-tangerine-400 hover:to-tangerine-500 text-obsidian-950 font-extrabold text-sm shadow-orange-glow transition active:scale-95 cursor-pointer"
                >
                  Confirm Table Reservation ({partySize} Guests • {time})
                </button>
              </div>
            </form>
            )}
          </div>
        ) : (
          /* Confirmation Success Screen */
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-white">Table Reserved & Confirmed!</h3>
            <p className="text-xs sm:text-sm text-[#CFC8C0] max-w-md mx-auto leading-relaxed">
              Thank you, <strong className="text-white">{confirmedData.guestName}</strong>! We have reserved{' '}
              <strong className="text-tangerine-400">Table {confirmedData.tableNumber}</strong> ({confirmedData.zone}) for{' '}
              <strong className="text-golden-400">{confirmedData.partySize} Guests</strong> on{' '}
              <strong className="text-white">{confirmedData.date}</strong> at{' '}
              <strong className="text-tangerine-400">{confirmedData.time}</strong> ({confirmedData.duration}).
            </p>
            <div className="p-3.5 rounded-2xl bg-obsidian-850 border border-white/10 inline-flex flex-col items-center gap-1">
              <span className="text-[10px] text-stone-400 uppercase tracking-widest">Booking Reference Code</span>
              <span className="font-mono text-lg font-black text-tangerine-400 tracking-wider">
                {confirmedData.idCode}
              </span>
              <span className="text-[11px] text-white/50">{confirmedData.occasion}</span>
            </div>
            <div className="pt-2">
              <button
                onClick={handleReset}
                className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
