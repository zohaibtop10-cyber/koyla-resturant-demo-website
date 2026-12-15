import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  Flame,
  Package,
  Bike,
  Home,
  Phone,
  MapPin,
  Receipt,
  ArrowLeft,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import {
  getOrders,
  getMyTrackedOrderIds,
  ONLINE_ORDER_STAGES,
  normalizeOrderStage,
  subscribeRMS,
  hydrateFromSyncServer,
} from '../services/restaurantStore';
import LiveDeliveryMap from '../components/shared/LiveDeliveryMap';
import RiderReviewCard from '../components/flavoro/RiderReviewCard';
import { sound } from '../utils/audio';

const STAGE_ICONS = {
  pending: Clock,
  confirmed: CheckCircle2,
  making: Flame,
  ready: Package,
  picked_up: Bike,
  completed: Home,
};

const STAGE_TIME_KEY = {
  pending: 'placedAt',
  confirmed: 'confirmedAt',
  making: 'startedAt',
  ready: 'readyAt',
  picked_up: 'pickedUpAt',
  completed: 'deliveredAt',
};

export default function OrderTrackingPage({
  initialOrderId = '',
  onNavigateHome,
  onNavigateMenu,
}) {
  const [orders, setOrders] = useState(() => getOrders());
  const [myOrderIds, setMyOrderIds] = useState(() => getMyTrackedOrderIds());
  const [searchId, setSearchId] = useState(() => {
    if (initialOrderId) return initialOrderId;
    const saved = getMyTrackedOrderIds();
    if (saved.length > 0) return saved[0];
    const firstOnline = getOrders().find((o) => o.type?.startsWith('online'));
    return firstOnline?.id || '';
  });
  const [lookupInput, setLookupInput] = useState(searchId);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (initialOrderId) {
      setSearchId(initialOrderId);
      setLookupInput(initialOrderId);
    }
  }, [initialOrderId]);

  useEffect(() => {
    hydrateFromSyncServer();
    const unsub = subscribeRMS(() => {
      setOrders(getOrders());
      setMyOrderIds(getMyTrackedOrderIds());
    });
    return () => unsub();
  }, []);

  const handleManualRefresh = async () => {
    sound.playPop();
    setIsRefreshing(true);
    await hydrateFromSyncServer();
    setOrders(getOrders());
    setTimeout(() => setIsRefreshing(false), 350);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    sound.playPop();
    setSearchId(lookupInput.trim().toUpperCase());
  };

  const trackedOrder = useMemo(() => {
    const clean = (searchId || '').trim().toUpperCase();
    if (!clean) return null;
    return (
      orders.find((o) => o.id.toUpperCase() === clean) ||
      orders.find((o) => o.phone && o.phone.replace(/\s+/g, '').includes(clean.replace(/\s+/g, '')))
    );
  }, [orders, searchId]);

  const recentOnlineOrders = useMemo(() => {
    const onlineOnly = orders.filter((o) => o.type && o.type.startsWith('online'));
    const preferred = onlineOnly.filter((o) => myOrderIds.includes(o.id));
    const others = onlineOnly.filter((o) => !myOrderIds.includes(o.id)).slice(0, 3);
    return [...preferred, ...others].slice(0, 6);
  }, [orders, myOrderIds]);

  const rawStageId = normalizeOrderStage(trackedOrder?.status);
  const activeStageId = rawStageId === 'accepted' ? 'ready' : rawStageId === 'on_the_way' ? 'picked_up' : rawStageId;
  const isCancelled = activeStageId === 'cancelled';
  const activeStageIndex = ONLINE_ORDER_STAGES.findIndex((s) => s.id === activeStageId);

  const visibleStages =
    trackedOrder?.type === 'online_pickup'
      ? ONLINE_ORDER_STAGES.filter((s) => s.id !== 'picked_up')
      : ONLINE_ORDER_STAGES;

  return (
    <div className="min-h-screen bg-[#070504] text-white pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Bar & Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFA000] hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Restaurant Home</span>
            </button>
            <h1 className="font-serif font-black text-3xl sm:text-4xl text-white tracking-tight">
              Track Your Live Order
            </h1>
            <p className="text-sm text-white/60">
              See every live step — from confirmation and preparation to rider pickup & doorstep delivery.
            </p>
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#FF5500] ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Sync Live Status</span>
          </button>
        </div>

        {/* Search / Quick Order Selector */}
        <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Enter Order ID (e.g. ORD-8925 or FLV-1234) or Phone..."
                className="w-full bg-black/60 border border-white/15 focus:border-[#FF5500] rounded-2xl pl-11 pr-4 py-3 text-sm text-white font-mono outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-lg shadow-[#FF5500]/20"
            >
              Track Order
            </button>
          </form>

          {recentOnlineOrders.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider mr-1">
                Recent Orders:
              </span>
              {recentOnlineOrders.map((ord) => {
                const selected = trackedOrder?.id === ord.id;
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => {
                      sound.playPop();
                      setLookupInput(ord.id);
                      setSearchId(ord.id);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold transition cursor-pointer border ${
                      selected
                        ? 'bg-[#FF5500] text-white border-[#FF5500]'
                        : 'bg-white/5 text-white/70 border-white/10 hover:text-white'
                    }`}
                  >
                    {ord.id} • ${Number(ord.total || 0).toFixed(0)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Main Order View */}
        {!trackedOrder ? (
          <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-12 text-center space-y-4">
            <ShoppingBag className="w-12 h-12 text-[#FF5500]/50 mx-auto" />
            <h2 className="font-serif font-bold text-2xl text-white">No Matching Order Found</h2>
            <p className="text-sm text-white/50 max-w-md mx-auto">
              Check your Order ID from checkout (for example <span className="font-mono text-[#FFA000]">ORD-8925</span>) or place a fresh order from our menu.
            </p>
            <button
              type="button"
              onClick={onNavigateMenu}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-black font-extrabold text-xs uppercase tracking-wider cursor-pointer"
            >
              Explore Menu & Order Now
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Delivery-Gated Rider Review Card (Unlocks strictly after order is Delivered; hides private rider profile) */}
            {trackedOrder.type === 'online_delivery' && activeStageId === 'completed' && (
              <RiderReviewCard
                order={trackedOrder}
                onReviewSubmitted={() => setOrders(getOrders())}
              />
            )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left 7 Cols: Live 6-Stage Stepper + Map */}
            <div className="lg:col-span-7 space-y-6">
              {/* Current Live Status Card */}
              <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-black text-2xl text-white">{trackedOrder.id}</span>
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase bg-[#FF5500]/20 text-[#FFA000] border border-[#FF5500]/40">
                        {trackedOrder.type === 'online_pickup' ? '🚗 Self Pickup' : '🛵 Home Delivery'}
                      </span>
                    </div>
                    <p className="text-xs text-white/50 mt-1">
                      Placed on {new Date(trackedOrder.placedAt).toLocaleString()}
                    </p>
                  </div>

                  {isCancelled ? (
                    <div className="px-4 py-2 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-300 font-bold text-xs flex items-center gap-2">
                      <XCircle className="w-4 h-4" />
                      <span>Order Cancelled</span>
                    </div>
                  ) : (
                    <div className="px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-bold text-xs flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span>
                        {ONLINE_ORDER_STAGES.find((s) => s.id === activeStageId)?.label || 'Order Placed'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Live Step-by-Step Timeline */}
                {!isCancelled && (
                  <div className="space-y-4">
                    {visibleStages.map((stage, idx) => {
                      const stageIdxInAll = ONLINE_ORDER_STAGES.findIndex((s) => s.id === stage.id);
                      const isDone = activeStageIndex > stageIdxInAll || activeStageId === 'completed';
                      const isCurrent = activeStageId === stage.id && activeStageId !== 'completed';
                      const Icon = STAGE_ICONS[stage.id] || Clock;
                      const ts = trackedOrder.timeline?.[STAGE_TIME_KEY[stage.id]];

                      return (
                        <div key={stage.id} className="flex items-start gap-4">
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-all ${
                                isCurrent
                                  ? 'bg-[#FF5500] text-white border-[#FFA000] shadow-lg shadow-[#FF5500]/40 scale-105'
                                  : isDone
                                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                                  : 'bg-white/5 text-white/30 border-white/10'
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            {idx < visibleStages.length - 1 && (
                              <div
                                className={`w-0.5 h-6 mt-1.5 rounded-full ${
                                  isDone ? 'bg-emerald-500/50' : 'bg-white/10'
                                }`}
                              />
                            )}
                          </div>

                          <div className="flex-1 pt-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3
                                className={`font-bold text-sm ${
                                  isCurrent ? 'text-[#FFA000]' : isDone ? 'text-white' : 'text-white/40'
                                }`}
                              >
                                {stage.label}
                                {isCurrent && (
                                  <span className="ml-2 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#FF5500]/20 text-[#FF5500]">
                                    Current Position
                                  </span>
                                )}
                              </h3>
                              {ts && (
                                <span className="text-[11px] font-mono text-white/50">
                                  {new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-white/50 mt-0.5">{stage.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Assigned Rider Details Card (When Assigned or Picked Up) */}
                {trackedOrder.type === 'online_delivery' && trackedOrder.assignedRiderName && (
                  <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-cyan-500 text-black flex items-center justify-center font-bold">
                        <Bike className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-cyan-300 tracking-wider block">
                          {activeStageId === 'picked_up'
                            ? 'Rider Picked Up • En Route to You'
                            : 'Assigned Delivery Rider'}
                        </span>
                        <h4 className="font-bold text-white text-sm">{trackedOrder.assignedRiderName}</h4>
                        <span className="text-[11px] text-white/60 font-mono">
                          {trackedOrder.riderVehicle || 'Delivery Bike'}
                        </span>
                      </div>
                    </div>

                    {trackedOrder.assignedRiderPhone && (
                      <a
                        href={`tel:${trackedOrder.assignedRiderPhone.replace(/\s+/g, '')}`}
                        className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Rider</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Free Live OpenStreetMap Tracker (Home Delivery Orders) */}
              {trackedOrder.type === 'online_delivery' && !isCancelled && (
                <LiveDeliveryMap order={trackedOrder} heightClass="h-80" />
              )}
            </div>

            {/* Right 5 Cols: Order Cost, Customer Address & Receipt */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl">
                <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
                  <Receipt className="w-5 h-5 text-[#FF5500]" />
                  <div>
                    <h3 className="font-serif font-bold text-xl text-white">Order Summary & Cost</h3>
                    <p className="text-xs text-white/50">Verified restaurant bill & delivery details</p>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="bg-black/40 border border-white/5 rounded-2xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-white/50">Customer:</span>
                    <span className="font-bold text-white">{trackedOrder.customerName}</span>
                  </div>
                  {trackedOrder.phone && (
                    <div className="flex justify-between gap-2">
                      <span className="text-white/50">Phone:</span>
                      <span className="font-mono text-white">{trackedOrder.phone}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-white/50 shrink-0">
                      {trackedOrder.type === 'online_pickup' ? 'Pickup:' : 'Deliver To:'}
                    </span>
                    <span className="text-right text-white/90 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#FF5500] shrink-0 mt-0.5" />
                      <span>{trackedOrder.address || 'Counter Pickup'}</span>
                    </span>
                  </div>
                  {trackedOrder.notes && (
                    <div className="pt-2 border-t border-white/5 text-[#FFA000] font-mono text-[11px]">
                      Note: {trackedOrder.notes}
                    </div>
                  )}
                </div>

                {/* Items List */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold uppercase text-white/40 tracking-wider">Items Ordered</h4>
                  <div className="space-y-2.5">
                    {(trackedOrder.items || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-black/40 border border-white/5 text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#FFA000] mr-2">{item.qty}x</span>
                          <span className="font-semibold text-white">{item.name}</span>
                        </div>
                        <span className="font-mono font-bold text-white">
                          ${(Number(item.price || 0) * Number(item.qty || 1)).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cost Totals */}
                <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
                  {Number(trackedOrder.discount || 0) > 0 && (
                    <>
                      <div className="flex justify-between text-white/60">
                        <span>Subtotal</span>
                        <span className="font-mono">${Number(trackedOrder.subtotal || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-400">
                        <span>Promo Discount</span>
                        <span className="font-mono">-${Number(trackedOrder.discount).toFixed(2)}</span>
                      </div>
                    </>
                  )}
                  {Number(trackedOrder.taxAmount || 0) > 0 && (
                    <div className="flex justify-between text-white/60">
                      <span>GST Tax ({trackedOrder.taxRate || 16}%)</span>
                      <span className="font-mono">+${Number(trackedOrder.taxAmount).toFixed(2)}</span>
                    </div>
                  )}
                  {(trackedOrder.extraCharges || []).map((chg) => (
                    <div key={chg.id} className="flex justify-between text-white/60">
                      <span>{chg.label}</span>
                      <span className="font-mono">+${Number(chg.amount ?? chg.value ?? 0).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-white/60">
                    <span>Delivery Fee</span>
                    {Number(trackedOrder.deliveryFee || 0) > 0 ? (
                      <span className="font-mono text-white">+${Number(trackedOrder.deliveryFee).toFixed(2)}</span>
                    ) : (
                      <span className="font-mono text-emerald-400">FREE</span>
                    )}
                  </div>
                  <div className="flex justify-between text-white/60">
                    <span>Payment Method</span>
                    <span className="font-bold text-white">{trackedOrder.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-white/10">
                    <span className="font-bold text-sm text-white">Total Cost</span>
                    <span className="font-serif font-black text-2xl text-[#FFA000]">
                      ${Number(trackedOrder.total || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        )}
      </div>
    </div>
  );
}
