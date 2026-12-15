import React, { useState } from 'react';
import {
  Star,
  Bike,
  CheckCircle2,
  Heart,
  Clock,
  ShieldCheck,
  Send,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import {
  RIDER_POSITIVE_TAGS,
  RIDER_NEGATIVE_TAGS,
  submitRiderReview,
  getRiderReviews,
} from '../../services/restaurantStore';
import { sound } from '../../utils/audio';

const CRITERIA = [
  { key: 'behaviorRating', label: 'Behavior & Politeness' },
  { key: 'timingRating', label: 'Delivery Timing & Speed' },
  { key: 'handlingRating', label: 'Food Care & Hot Bag' },
  { key: 'communicationRating', label: 'Communication & Call' },
  { key: 'cashHandlingRating', label: 'Exact Change / Payment' },
];

export default function RiderReviewCard({ order, onReviewSubmitted }) {
  const existingReview = getRiderReviews().find((r) => r.orderId === order?.id);
  const [overallRating, setOverallRating] = useState(5);
  const [criteria, setCriteria] = useState({
    behaviorRating: 5,
    timingRating: 5,
    handlingRating: 5,
    communicationRating: 5,
    cashHandlingRating: 5,
  });
  const [selectedTags, setSelectedTags] = useState(['Polite & Respectful', 'Super Fast Arrival']);
  const [comment, setComment] = useState('');
  const [tipNote, setTipNote] = useState('');
  const [submittedReview, setSubmittedReview] = useState(existingReview || null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!order || order.type !== 'online_delivery') return null;

  const isDelivered = order.status === 'completed' || order.status === 'delivered';
  if (!isDelivered) return null;

  const riderName = order.assignedRiderName || 'Ali Raza';
  const riderId = order.assignedRiderId || 'staff-5';
  const vehicle = order.riderVehicle || 'Delivery Motorcycle';

  const startMs = new Date(order.timeline?.pickedUpAt || order.timeline?.acceptedAt || order.placedAt).getTime();
  const endMs = new Date(order.timeline?.deliveredAt || Date.now()).getTime();
  const minsTaken = Math.max(8, Math.min(120, Math.round((endMs - startMs) / 60000)));

  const toggleTag = (tag) => {
    sound.playPop();
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = submitRiderReview({
      orderId: order.id,
      riderId,
      riderName,
      customerName: order.customerName || 'Verified Customer',
      overallRating,
      ...criteria,
      tags: selectedTags,
      comment,
      tipNote,
      deliveryMinutes: minsTaken,
    });
    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }
    sound.playChime();
    setSubmittedReview(res.review);
    if (onReviewSubmitted) onReviewSubmitted(res.review);
  };

  // Already reviewed confirmation state
  if (submittedReview || order.riderReviewSubmitted) {
    const rev = submittedReview || {
      overallRating: order.riderRatingSummary?.overallRating || 5,
      behaviorRating: order.riderRatingSummary?.behaviorRating || 5,
      timingRating: order.riderRatingSummary?.timingRating || 5,
      tags: [],
    };
    return (
      <div className="bg-gradient-to-br from-emerald-950/50 to-[#120F0D] border border-emerald-500/40 rounded-3xl p-6 shadow-2xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-white">
                Thank You for Rating {riderName}!
              </h3>
              <p className="text-xs text-white/60">
                Your verified delivery feedback for Order <span className="font-mono text-emerald-300">{order.id}</span> has been recorded privately for restaurant quality review.
              </p>
            </div>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-center">
            <span className="font-serif font-black text-xl text-amber-400 block">
              {rev.overallRating}.0 ★
            </span>
            <span className="text-[10px] font-mono text-white/60 uppercase">Submitted</span>
          </div>
        </div>
        {rev.comment && (
          <p className="text-xs text-white/80 bg-black/40 border border-white/10 rounded-xl p-3 italic">
            “{rev.comment}”
          </p>
        )}
      </div>
    );
  }

  const tagPool = overallRating >= 4 ? RIDER_POSITIVE_TAGS : RIDER_NEGATIVE_TAGS;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gradient-to-br from-[#17120E] via-[#120F0D] to-[#0D1318] border border-amber-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5"
    >
      {/* Minimal Privacy-Safe Rider Banner (No Phone/CNIC/Address/Profile Directory Exposed) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shrink-0">
            <Bike className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/35 text-amber-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Delivered • Rate Your Rider
              </span>
              <span className="text-[11px] font-mono text-white/50 flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-400" /> {minsTaken} mins
              </span>
            </div>
            <h3 className="font-serif font-black text-xl text-white mt-1">{riderName}</h3>
            <p className="text-xs text-white/55 font-mono">
              Order {order.id} • {vehicle}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <span className="text-[10px] text-white/45 uppercase font-bold block">Overall Rating</span>
          <div className="flex items-center gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => {
                  sound.playPop();
                  setOverallRating(star);
                  if (star <= 3) setSelectedTags(['Late Arrival']);
                  else setSelectedTags(['Polite & Respectful', 'Super Fast Arrival']);
                }}
                className="p-0.5 transition-transform hover:scale-125 cursor-pointer"
              >
                <Star
                  className={`w-7 h-7 ${
                    overallRating >= star ? 'fill-amber-400 text-amber-400' : 'text-white/20'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 5-Axis Criteria Ratings (Behavior, Timing, Food Handling, Communication, Change) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {CRITERIA.map((crit) => {
          const val = criteria[crit.key];
          return (
            <div key={crit.key} className="p-3 rounded-2xl bg-black/45 border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white/85">{crit.label}</span>
                <span className="font-mono font-black text-[#FFA000]">{val}/5</span>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      sound.playPop();
                      setCriteria((prev) => ({ ...prev, [crit.key]: n }));
                    }}
                    className="flex-1 py-1 rounded-lg bg-white/[0.03] hover:bg-white/10 flex items-center justify-center cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        val >= n ? 'fill-[#FFA000] text-[#FFA000]' : 'text-white/20'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick One-Tap Tags */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-white/60 flex items-center gap-1.5">
          <ThumbsUp className="w-3.5 h-3.5 text-[#FF5500]" />
          <span>{overallRating >= 4 ? 'What did your rider do great?' : 'What went wrong with delivery?'}</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {tagPool.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  active
                    ? overallRating >= 4
                      ? 'bg-emerald-500 border-emerald-400 text-black'
                      : 'bg-red-500 border-red-400 text-white'
                    : 'bg-white/5 border-white/15 text-white/70 hover:text-white'
                }`}
              >
                {active ? '✓ ' : '+ '}
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comment + Optional Appreciation / Tip Note */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
            Review About Rider Behavior & Timing (Optional)
          </label>
          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How was the rider's behavior, speed, phone communication, and change handling?"
            className="w-full bg-black/55 border border-white/15 focus:border-[#FF5500] rounded-2xl p-3 text-xs text-white outline-none"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
            Compliment / Tip Note (Optional)
          </label>
          <input
            type="text"
            value={tipNote}
            onChange={(e) => setTipNote(e.target.value)}
            placeholder="e.g. Gave Rs. 100 tip / Great job!"
            className="w-full bg-black/55 border border-white/15 focus:border-emerald-400 rounded-2xl p-3 text-xs text-white outline-none"
          />
          <p className="text-[10px] text-white/40 mt-1.5 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" /> Private feedback goes directly to Management.
          </p>
        </div>
      </div>

      {errorMsg && (
        <p className="text-xs text-red-400 bg-red-950/40 border border-red-500/35 rounded-xl p-2.5">{errorMsg}</p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg"
        >
          <Send className="w-4 h-4" />
          <span>Submit Rider Rating ({overallRating}★)</span>
        </button>
      </div>
    </form>
  );
}
