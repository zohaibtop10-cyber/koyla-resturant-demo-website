import React, { useState, useMemo } from 'react';
import {
  Globe,
  Plus,
  Clock,
  Phone,
  MapPin,
  CheckCircle2,
  Flame,
  Package,
  Bike,
  Edit3,
  Trash2,
  Printer,
  X,
  Search,
  Navigation,
  ExternalLink,
  Receipt,
} from 'lucide-react';
import {
  ONLINE_ORDER_STAGES,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  inferPaymentStatus,
  settleOrderBill,
  normalizeOrderStage,
  getStaffDirectory,
  assignOrderRider,
  deleteOrder,
} from '../../services/restaurantStore';
import LiveDeliveryMap from '../shared/LiveDeliveryMap';
import { sound } from '../../utils/audio';

const STAGE_STYLES = {
  pending: {
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    border: 'border-amber-500/50',
    label: '1. Order Placed (New)',
  },
  confirmed: {
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    border: 'border-blue-500/40',
    label: '2. Confirmed',
  },
  making: {
    badge: 'bg-[#FF5500]/20 text-[#FFA000] border-[#FF5500]/45',
    border: 'border-[#FF5500]/45',
    label: '3. Started / Making',
  },
  ready: {
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    border: 'border-emerald-500/45',
    label: '4. Order Ready',
  },
  accepted: {
    badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40',
    border: 'border-cyan-500/45',
    label: '4b. Rider Accepted',
  },
  picked_up: {
    badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/45',
    border: 'border-cyan-500/50',
    label: '5. Rider Picked Up',
  },
  on_the_way: {
    badge: 'bg-[#FF5500]/20 text-[#FFA000] border-[#FF5500]/45',
    border: 'border-[#FF5500]/50',
    label: '5b. On the Way 🛵',
  },
  completed: {
    badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    border: 'border-white/[0.08]',
    label: '6. Delivered ✓',
  },
  cancelled: {
    badge: 'bg-red-500/15 text-red-400 border-red-500/30',
    border: 'border-red-500/20 opacity-65',
    label: 'Cancelled',
  },
};

export default function OnlineOrdersTab({
  orders,
  setOrders,
  onUpdateStatus,
  onOpenNewOrderModal,
  onOpenEditOrderModal,
  onPrintReceipt,
  onOpenRiderTab,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapModalOrderId, setMapModalOrderId] = useState(null);

  const staffList = useMemo(() => getStaffDirectory(), [orders]);
  const riders = useMemo(() => {
    const tagged = staffList.filter(
      (s) => s.isRider || (s.postTitle || '').toLowerCase().includes('rider')
    );
    return tagged.length > 0 ? staffList : staffList;
  }, [staffList]);

  const onlineOrders = useMemo(
    () => orders.filter((o) => o.type === 'online_delivery' || o.type === 'online_pickup'),
    [orders]
  );

  const stageCounts = useMemo(() => {
    const counts = {
      all: onlineOrders.length,
      pending: 0,
      confirmed: 0,
      making: 0,
      ready: 0,
      picked_up: 0,
      completed: 0,
      cancelled: 0,
    };
    onlineOrders.forEach((o) => {
      const st = normalizeOrderStage(o.status);
      const bucket = st === 'accepted' ? 'ready' : st === 'on_the_way' ? 'picked_up' : st;
      if (counts[bucket] !== undefined) counts[bucket] += 1;
    });
    return counts;
  }, [onlineOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return onlineOrders.filter((o) => {
      const norm = normalizeOrderStage(o.status);
      const bucket = norm === 'accepted' ? 'ready' : norm === 'on_the_way' ? 'picked_up' : norm;
      if (statusFilter !== 'all' && bucket !== statusFilter && norm !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.phone || '').toLowerCase().includes(q) ||
        (o.address || '').toLowerCase().includes(q) ||
        (o.assignedRiderName || '').toLowerCase().includes(q)
      );
    });
  }, [onlineOrders, statusFilter, searchQuery]);

  const mapModalOrder = useMemo(
    () => orders.find((o) => o.id === mapModalOrderId) || null,
    [orders, mapModalOrderId]
  );

  const handleAssignRider = (ordId, riderId) => {
    sound.playPop();
    const chosen = riders.find((r) => r.id === riderId) || null;
    setOrders(assignOrderRider(ordId, chosen));
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Header & Pipeline Filter Strip */}
      <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FF5500]/15 border border-[#FF5500]/40 flex items-center justify-center text-[#FF5500]">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-2xl text-white">Online Orders Live Dispatch</h2>
              <p className="text-xs text-white/50">
                Customers track every live stage on the website: Placed → Confirmed → Making → Ready → Rider Picked Up → Delivered.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onOpenRiderTab && (
              <button
                type="button"
                onClick={onOpenRiderTab}
                className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Bike className="w-4 h-4" />
                <span>Open Rider Dispatch</span>
              </button>
            )}
            <a
              href="http://localhost:3000/track-order"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white/80 font-bold text-xs flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#FFA000]" />
              <span>Customer Track Page</span>
            </a>
            <button
              type="button"
              onClick={onOpenNewOrderModal}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add Online Order</span>
            </button>
          </div>
        </div>

        {/* Filter Pills + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: `All (${stageCounts.all})` },
              { id: 'pending', label: `Placed (${stageCounts.pending})` },
              { id: 'confirmed', label: `Confirmed (${stageCounts.confirmed})` },
              { id: 'making', label: `Making (${stageCounts.making})` },
              { id: 'ready', label: `Ready (${stageCounts.ready})` },
              { id: 'picked_up', label: `Picked Up (${stageCounts.picked_up})` },
              { id: 'completed', label: `Delivered (${stageCounts.completed})` },
              { id: 'cancelled', label: `Cancelled (${stageCounts.cancelled})` },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  sound.playPop();
                  setStatusFilter(s.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  statusFilter === s.id
                    ? 'bg-[#FF5500] text-white shadow shadow-[#FF5500]/30'
                    : 'bg-white/[0.04] text-white/60 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search #ID, guest, phone..."
              className="w-full bg-black/60 border border-white/15 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white outline-none focus:border-[#FF5500]"
            />
          </div>
        </div>
      </div>

      {/* Pro Dispatch Order Cards */}
      {filteredOrders.length === 0 ? (
        <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-12 text-center text-white/45 text-sm">
          No online orders match this filter right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredOrders.map((ord) => {
            const stage = normalizeOrderStage(ord.status);
            const style = STAGE_STYLES[stage] || STAGE_STYLES.pending;
            const stageIdx = ONLINE_ORDER_STAGES.findIndex((s) => s.id === stage);
            const minutesAgo = Math.max(0, Math.floor((Date.now() - new Date(ord.placedAt).getTime()) / 60000));
            const isCOD = (ord.paymentMethod || '').toLowerCase().includes('cash');
            const isDelivery = ord.type === 'online_delivery';

            return (
              <div
                key={ord.id}
                className={`bg-[#120F0D] border ${style.border} rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl transition-all`}
              >
                {/* Top Status Bar */}
                <div className="px-5 py-3 bg-black/50 border-b border-white/[0.07] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-white text-sm">{ord.id}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/5 text-white/80 border border-white/10">
                      {isDelivery ? '🛵 Delivery' : '🚗 Pickup'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${style.badge}`}>
                      {style.label}
                    </span>
                    <span className="text-[11px] text-white/50 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#FFA000]" />
                      {minutesAgo}m
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 space-y-4 flex-1">
                  {/* Live 6-Step Progress Bar */}
                  {stage !== 'cancelled' && (
                    <div className="space-y-1.5">
                      <div className="grid grid-cols-6 gap-1">
                        {ONLINE_ORDER_STAGES.map((st, idx) => {
                          const filled = stageIdx >= idx;
                          return (
                            <div
                              key={st.id}
                              title={st.label}
                              className={`h-1.5 rounded-full transition-all ${
                                stage === st.id && stage !== 'completed'
                                  ? 'bg-[#FFA000] animate-pulse'
                                  : filled
                                  ? 'bg-emerald-500'
                                  : 'bg-white/10'
                              }`}
                            />
                          );
                        })}
                      </div>
                      <div className="flex justify-between text-[9px] font-mono text-white/40 uppercase">
                        <span>Placed</span>
                        <span>Confirmed</span>
                        <span>Making</span>
                        <span>Ready</span>
                        <span>Picked Up</span>
                        <span>Delivered</span>
                      </div>
                    </div>
                  )}

                  {/* Customer Info Block */}
                  <div className="bg-black/35 border border-white/[0.06] rounded-2xl p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-white text-sm">{ord.customerName}</h4>
                      {ord.phone && (
                        <a
                          href={`tel:${ord.phone.replace(/\s+/g, '')}`}
                          className="text-[11px] font-mono text-[#FFA000] hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{ord.phone}</span>
                        </a>
                      )}
                    </div>
                    {ord.address && (
                      <p className="text-xs text-white/75 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#FF5500] shrink-0 mt-0.5" />
                        <span>{ord.address}</span>
                      </p>
                    )}
                    {ord.notes && (
                      <p className="text-[11px] text-[#FFA000] font-mono bg-[#FFA000]/10 px-2.5 py-1 rounded-lg">
                        Note: {ord.notes}
                      </p>
                    )}
                  </div>

                  {/* Items, Cost & Live Payment Controls */}
                  <div className="bg-black/45 rounded-2xl p-3.5 space-y-2.5 border border-white/5">
                    <div className="flex items-center justify-between text-[10px] text-white/40 uppercase font-bold tracking-wider">
                      <span>Order Items ({(ord.items || []).reduce((s, i) => s + Number(i.qty || 1), 0)})</span>
                      {(() => {
                        const paySt = inferPaymentStatus(ord);
                        return (
                          <span
                            className={`px-2 py-0.5 rounded-full font-black ${
                              paySt === 'paid'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                                : paySt === 'partial'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                                : paySt === 'refunded'
                                ? 'bg-red-500/20 text-red-300 border border-red-500/35'
                                : 'bg-white/10 text-amber-200 border border-white/15'
                            }`}
                          >
                            {paySt.toUpperCase()}
                          </span>
                        );
                      })()}
                    </div>
                    <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                      {(ord.items || []).map((item, idx) => (
                        <div key={idx} className="flex items-start justify-between text-xs">
                          <div>
                            <span className="font-bold text-[#FFA000] mr-1.5">{item.qty}x</span>
                            <span className="text-white/90">{item.name}</span>
                          </div>
                          <span className="font-mono text-white/80 font-semibold">
                            ${(Number(item.price || 0) * Number(item.qty || 1)).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-1.5">
                      <select
                        value={ord.paymentMethod || 'Cash on Delivery (COD)'}
                        onChange={(e) => {
                          sound.playPop();
                          setOrders(settleOrderBill(ord.id, { paymentMethod: e.target.value }));
                        }}
                        className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white outline-none"
                        title="Payment Option"
                      >
                        {!PAYMENT_METHOD_OPTIONS.includes(ord.paymentMethod) && ord.paymentMethod && (
                          <option value={ord.paymentMethod} className="bg-[#120F0D]">{ord.paymentMethod}</option>
                        )}
                        {PAYMENT_METHOD_OPTIONS.map((pm) => (
                          <option key={pm} value={pm} className="bg-[#120F0D]">{pm}</option>
                        ))}
                      </select>
                      <select
                        value={inferPaymentStatus(ord)}
                        onChange={(e) => {
                          sound.playPop();
                          const nextPs = e.target.value;
                          setOrders(
                            settleOrderBill(ord.id, {
                              paymentStatus: nextPs,
                              amountPaid: nextPs === 'paid' ? Number(ord.total || 0) : Number(ord.amountPaid || 0),
                            })
                          );
                        }}
                        className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-[11px] font-bold text-amber-300 outline-none"
                        title="Payment Status"
                      >
                        {PAYMENT_STATUS_OPTIONS.map((ps) => (
                          <option key={ps.id} value={ps.id} className="bg-[#120F0D] text-white">
                            {ps.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {(ord.taxAmount > 0 || ord.deliveryFee > 0 || (ord.extraCharges || []).length > 0 || ord.discount > 0) && (
                      <div className="text-[10px] font-mono text-white/55 space-y-0.5 pt-1 border-t border-white/5">
                        <div className="flex justify-between">
                          <span>Sub: ${Number(ord.subtotal ?? ord.total ?? 0).toFixed(2)}</span>
                          {ord.discount > 0 && <span className="text-emerald-400">Disc: -${Number(ord.discount).toFixed(2)}</span>}
                        </div>
                        <div className="flex flex-wrap gap-x-2 text-amber-300/85">
                          {ord.taxAmount > 0 && <span>GST: +${Number(ord.taxAmount).toFixed(2)}</span>}
                          {ord.deliveryFee > 0 && <span>Del: +${Number(ord.deliveryFee).toFixed(2)}</span>}
                          {(ord.extraCharges || []).map((c) => (
                            <span key={c.id}>{c.label}: +${Number(c.amount ?? c.value ?? 0).toFixed(2)}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="pt-1.5 flex items-center justify-between">
                      <span className="text-xs font-bold text-white/60">Total Order Bill</span>
                      <span className="font-serif font-black text-xl text-[#FFA000]">
                        ${Number(ord.total || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Rider Assignment & Picked Up Indicator (For Delivery Orders) */}
                  {isDelivery && stage !== 'cancelled' && (
                    <div className="p-3 bg-cyan-950/25 border border-cyan-500/25 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                          <Bike className="w-3.5 h-3.5" />
                          <span>Delivery Rider</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            stage === 'picked_up' || stage === 'completed'
                              ? 'bg-cyan-500 text-black'
                              : 'bg-white/10 text-white/60'
                          }`}
                        >
                          {stage === 'picked_up' || stage === 'completed' ? 'Picked Up ✓' : 'Not Picked Up Yet'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={ord.assignedRiderId || ''}
                          onChange={(e) => handleAssignRider(ord.id, e.target.value)}
                          className="flex-1 bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none"
                        >
                          <option value="" className="bg-[#120F0D]">-- Assign Rider --</option>
                          {riders.map((r) => (
                            <option key={r.id} value={r.id} className="bg-[#120F0D]">
                              {r.name} ({r.postTitle || r.role})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playPop();
                            setMapModalOrderId(ord.id);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-300 border border-cyan-500/35 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          title="View Live Delivery Map"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>Map</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Footer (Strict 6-Stage Progression + Edit / Delete / Print) */}
                <div className="px-5 py-4 bg-black/40 border-t border-white/[0.06] flex items-center gap-2">
                  {stage === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(ord.id, 'confirmed')}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm Order</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(ord.id, 'cancelled')}
                        className="p-2.5 rounded-xl bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/30 transition-colors cursor-pointer"
                        title="Cancel Order"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {stage === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(ord.id, 'making')}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <Flame className="w-4 h-4" />
                      <span>Start Making Order</span>
                    </button>
                  )}

                  {stage === 'making' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(ord.id, 'ready')}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Package className="w-4 h-4" />
                      <span>Order Ready</span>
                    </button>
                  )}

                  {stage === 'ready' && isDelivery && (
                    <button
                      type="button"
                      onClick={() => {
                        const fallbackRider =
                          riders.find((r) => r.id === ord.assignedRiderId) ||
                          riders.find((r) => r.isRider || (r.postTitle || '').toLowerCase().includes('rider')) ||
                          riders[0];
                        onUpdateStatus(
                          ord.id,
                          'picked_up',
                          fallbackRider
                            ? {
                                assignedRiderId: fallbackRider.id,
                                assignedRiderName: fallbackRider.name,
                                assignedRiderPhone: fallbackRider.phone || '+92 304 7788991',
                                riderVehicle: fallbackRider.vehicle || 'Delivery Bike',
                              }
                            : {}
                        );
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Bike className="w-4 h-4" />
                      <span>Mark Picked Up</span>
                    </button>
                  )}

                  {stage === 'ready' && !isDelivery && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(ord.id, 'completed')}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider cursor-pointer"
                    >
                      <span>Customer Picked Up ✓</span>
                    </button>
                  )}

                  {(stage === 'picked_up' || stage === 'on_the_way' || stage === 'accepted') && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(ord.id, 'completed')}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-bold text-xs uppercase tracking-wider cursor-pointer"
                    >
                      <span>Mark Delivered ✓</span>
                    </button>
                  )}

                  {stage === 'completed' && (
                    <span className="flex-1 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-center text-xs font-semibold font-mono">
                      Delivered & Completed ✓
                    </span>
                  )}

                  {stage === 'cancelled' && (
                    <span className="flex-1 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-center text-xs font-semibold font-mono">
                      Cancelled
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenEditOrderModal(ord)}
                    className="p-2.5 rounded-xl bg-white/[0.05] hover:bg-[#FFA000]/20 text-white/70 hover:text-[#FFA000] border border-white/5 transition-colors cursor-pointer"
                    title="Edit Order"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playPop();
                      setOrders(deleteOrder(ord.id));
                    }}
                    className="p-2.5 rounded-xl bg-white/[0.05] hover:bg-red-500/20 text-white/70 hover:text-red-400 border border-white/5 transition-colors cursor-pointer"
                    title="Delete Order"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onPrintReceipt(ord)}
                    className="px-3 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    title="Open Complete Billing & Invoice"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Bill</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Live Map Modal */}
      {mapModalOrder && (
        <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#120F0D] border border-white/15 rounded-3xl w-full max-w-3xl p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-xl text-white">
                  Live Delivery Route • {mapModalOrder.id} ({mapModalOrder.customerName})
                </h3>
                <p className="text-xs text-white/50">{mapModalOrder.address}</p>
              </div>
              <button
                type="button"
                onClick={() => setMapModalOrderId(null)}
                className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <LiveDeliveryMap order={mapModalOrder} heightClass="h-96" />
          </div>
        </div>
      )}
    </main>
  );
}
