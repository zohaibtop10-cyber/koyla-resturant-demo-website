import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Bike,
  MapPin,
  Phone,
  CheckCircle2,
  Navigation,
  Play,
  Square,
  ExternalLink,
  Copy,
  Check,
  Package,
  DollarSign,
  ArrowLeft,
  ShieldCheck,
  XCircle,
  Truck,
  Banknote,
  Megaphone,
  Star,
  Award,
  Clock,
  Shield,
  Mail,
  Edit3,
  Trash2,
  UserCheck,
  MessageSquare,
} from 'lucide-react';
import {
  getStaffDirectory,
  saveStaffMember,
  normalizeOrderStage,
  updateOrderRiderLocation,
  inferPaymentStatus,
  settleOrderBill,
  getOwnerSettings,
  appendAuditLog,
  getRiderReviews,
  deleteRiderReview,
  computeRiderStats,
  subscribeRMS,
  RESTAURANT_COORDS,
} from '../../services/restaurantStore';
import LiveDeliveryMap from '../shared/LiveDeliveryMap';
import { sound } from '../../utils/audio';

const ACTIVE_RIDER_STAGES = new Set(['accepted', 'picked_up', 'on_the_way']);

export default function RiderPortalTab({
  orders,
  setOrders,
  onUpdateStatus,
  currentStaff,
  cms,
  isStandalone = false,
  onExitStandalone,
}) {
  const staffDirectory = useMemo(() => getStaffDirectory(), [orders]);
  const riderProfiles = useMemo(() => {
    const tagged = staffDirectory.filter(
      (s) => s.isRider || (s.postTitle || '').toLowerCase().includes('rider')
    );
    return tagged.length > 0 ? tagged : staffDirectory;
  }, [staffDirectory]);

  const [selectedRiderId, setSelectedRiderId] = useState(() => {
    if (currentStaff?.isRider) return currentStaff.id;
    return riderProfiles[0]?.id || 'staff-5';
  });
  const [subTab, setSubTab] = useState('ready'); // 'ready' | 'active' | 'delivered' | 'profiles'
  const [simulatingOrderId, setSimulatingOrderId] = useState(null);
  const [gpsActiveOrderId, setGpsActiveOrderId] = useState(null);
  const [gpsError, setGpsError] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [riderReviews, setRiderReviews] = useState(() => getRiderReviews());
  const [profileRiderId, setProfileRiderId] = useState(() => riderProfiles[0]?.id || 'staff-5');
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({});

  useEffect(() => {
    const unsub = subscribeRMS((event) => {
      if (event === 'RIDER_REVIEWS_UPDATED' || event === 'STORAGE_SYNC') {
        setRiderReviews(getRiderReviews());
      }
    });
    return () => unsub();
  }, []);

  // Per-order COD Cash Given & Returned Change + Cancel Reason state
  const [codInputs, setCodInputs] = useState({});
  const [cancelModalOrderId, setCancelModalOrderId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const simTimerRef = useRef(null);
  const gpsWatchRef = useRef(null);
  const ownerSettings = getOwnerSettings();
  const currency = ownerSettings?.currencySymbol || '$';
  const rmsCms = cms?.rmsPortal || {};

  const activeRider = useMemo(
    () => riderProfiles.find((r) => r.id === selectedRiderId) || riderProfiles[0],
    [riderProfiles, selectedRiderId]
  );

  // Stop background intervals cleanly on unmount
  useEffect(() => {
    return () => {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
      if (gpsWatchRef.current && navigator.geolocation) {
        navigator.geolocation.clearWatch(gpsWatchRef.current);
      }
    };
  }, []);

  const deliveryOrders = useMemo(
    () => orders.filter((o) => o.type === 'online_delivery'),
    [orders]
  );

  const readyToAccept = useMemo(
    () => deliveryOrders.filter((o) => normalizeOrderStage(o.status) === 'ready'),
    [deliveryOrders]
  );

  const activeDeliveries = useMemo(
    () => deliveryOrders.filter((o) => ACTIVE_RIDER_STAGES.has(normalizeOrderStage(o.status))),
    [deliveryOrders]
  );

  const deliveredOrders = useMemo(
    () => deliveryOrders.filter((o) => normalizeOrderStage(o.status) === 'completed'),
    [deliveryOrders]
  );

  const cancelledOrders = useMemo(
    () => deliveryOrders.filter((o) => normalizeOrderStage(o.status) === 'cancelled'),
    [deliveryOrders]
  );

  const codCollectedToday = useMemo(() => {
    return deliveredOrders
      .filter((o) => {
        const paySt = inferPaymentStatus(o);
        const isCash = (o.paymentMethod || '').toLowerCase().includes('cash');
        const matchesRider = !o.assignedRiderId || o.assignedRiderId === activeRider?.id;
        return paySt === 'paid' && isCash && matchesRider;
      })
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
  }, [deliveredOrders, activeRider?.id]);

  // Step 1: Rider Accepts Order -> Moves to Active Deliveries
  const handleAcceptOrder = (ord) => {
    sound.playChime();
    onUpdateStatus(ord.id, 'accepted', {
      assignedRiderId: activeRider?.id || 'staff-5',
      assignedRiderName: activeRider?.name || 'Ali Raza',
      assignedRiderPhone: activeRider?.phone || '+92 304 7788991',
      riderVehicle: activeRider?.vehicle || 'Honda CD-70',
      riderLocation: {
        lat: RESTAURANT_COORDS.lat,
        lng: RESTAURANT_COORDS.lng,
        progressPct: 0,
        isSimulating: false,
        updatedAt: new Date().toISOString(),
      },
    });
    setSubTab('active');
  };

  // Step 2a: Mark Picked Up
  const handleMarkPicked = (ord) => {
    sound.playPop();
    onUpdateStatus(ord.id, 'picked_up', {
      assignedRiderId: ord.assignedRiderId || activeRider?.id || 'staff-5',
      assignedRiderName: ord.assignedRiderName || activeRider?.name || 'Ali Raza',
      assignedRiderPhone: ord.assignedRiderPhone || activeRider?.phone || '+92 304 7788991',
      riderVehicle: ord.riderVehicle || activeRider?.vehicle || 'Honda CD-70',
      riderLocation: {
        ...(ord.riderLocation || { lat: RESTAURANT_COORDS.lat, lng: RESTAURANT_COORDS.lng }),
        progressPct: Math.max(15, ord.riderLocation?.progressPct || 15),
        updatedAt: new Date().toISOString(),
      },
    });
  };

  // Step 2b: Mark On the Way
  const handleMarkOnTheWay = (ord) => {
    sound.playPop();
    onUpdateStatus(ord.id, 'on_the_way', {
      riderLocation: {
        ...(ord.riderLocation || { lat: RESTAURANT_COORDS.lat, lng: RESTAURANT_COORDS.lng }),
        progressPct: Math.max(55, ord.riderLocation?.progressPct || 55),
        updatedAt: new Date().toISOString(),
      },
    });
  };

  const stopTrackingForOrder = (orderId) => {
    if (simulatingOrderId === orderId && simTimerRef.current) {
      clearInterval(simTimerRef.current);
      setSimulatingOrderId(null);
    }
    if (gpsActiveOrderId === orderId && gpsWatchRef.current && navigator.geolocation) {
      navigator.geolocation.clearWatch(gpsWatchRef.current);
      setGpsActiveOrderId(null);
    }
  };

  const getOrderCodValues = (ord) => {
    const billTotal = Number(ord.total || 0);
    const entry = codInputs[ord.id] || {};
    const givenStr = entry.given !== undefined ? entry.given : (ord.amountPaid > 0 ? String(ord.amountPaid) : '');
    const givenNum = givenStr === '' ? 0 : Math.max(0, Number(givenStr) || 0);
    const autoChange = givenNum > billTotal ? Math.round((givenNum - billTotal) * 100) / 100 : 0;
    const returnedStr =
      entry.returned !== undefined
        ? entry.returned
        : ord.changeDue > 0
        ? String(ord.changeDue)
        : autoChange > 0
        ? String(autoChange.toFixed(2))
        : '0';
    const returnedNum = Math.max(0, Number(returnedStr) || 0);
    return { billTotal, givenStr, givenNum, returnedStr, returnedNum, autoChange };
  };

  const updateCodField = (ord, field, val) => {
    const billTotal = Number(ord.total || 0);
    setCodInputs((prev) => {
      const cur = prev[ord.id] || {};
      const next = { ...cur, [field]: val };
      if (field === 'given') {
        const gNum = Number(val) || 0;
        const autoChg = gNum > billTotal ? Math.round((gNum - billTotal) * 100) / 100 : 0;
        next.returned = autoChg > 0 ? String(autoChg.toFixed(2)) : '0';
        next.markPaid = gNum >= billTotal;
      }
      return { ...prev, [ord.id]: next };
    });
  };

  // Mark Paid Only (COD / Cash Settlement)
  const handleMarkPaidOnly = (ord) => {
    sound.playChime();
    const { billTotal, givenNum, returnedNum } = getOrderCodValues(ord);
    const paidVal = givenNum > 0 ? givenNum : billTotal;
    const updatedList = settleOrderBill(ord.id, {
      paymentStatus: 'paid',
      amountPaid: paidVal,
      changeDue: returnedNum,
      cashGiven: paidVal,
      cashReturned: returnedNum,
      billingNotes: `Collected by Rider ${activeRider?.name || 'Rider'} (Given: ${currency}${paidVal.toFixed(2)}, Returned: ${currency}${returnedNum.toFixed(2)})`,
    });
    if (setOrders) setOrders(updatedList);
    appendAuditLog({
      actor: activeRider?.name || 'Rider',
      role: 'Rider',
      category: 'orders',
      action: `Rider Marked Paid (${ord.id})`,
      detail: `Bill ${currency}${billTotal.toFixed(2)} | Given ${currency}${paidVal.toFixed(2)} | Returned ${currency}${returnedNum.toFixed(2)}`,
    });
  };

  // Step 2c: Mark Delivered (optionally also marks Paid!)
  const handleMarkDelivered = (ord, markPaidToo = false) => {
    sound.playChime();
    stopTrackingForOrder(ord.id);
    const alreadyPaid = inferPaymentStatus(ord) === 'paid';
    const { billTotal, givenNum, returnedNum } = getOrderCodValues(ord);
    const shouldSettlePaid = alreadyPaid || markPaidToo || givenNum >= billTotal;

    if (shouldSettlePaid && !alreadyPaid) {
      const paidVal = givenNum > 0 ? givenNum : billTotal;
      const settled = settleOrderBill(ord.id, {
        paymentStatus: 'paid',
        amountPaid: paidVal,
        changeDue: returnedNum,
        cashGiven: paidVal,
        cashReturned: returnedNum,
        billingNotes: `COD Collected by Rider ${activeRider?.name || 'Rider'} (Given: ${currency}${paidVal.toFixed(2)}, Returned: ${currency}${returnedNum.toFixed(2)})`,
      });
      if (setOrders) setOrders(settled);
    }

    onUpdateStatus(ord.id, 'completed', {
      paymentStatus: shouldSettlePaid ? 'paid' : inferPaymentStatus(ord),
      riderLocation: {
        ...(ord.riderLocation || {}),
        progressPct: 100,
        isSimulating: false,
        updatedAt: new Date().toISOString(),
      },
    });
  };

  // Cancel Order by Rider
  const handleConfirmCancel = (ord) => {
    sound.playPop();
    stopTrackingForOrder(ord.id);
    onUpdateStatus(ord.id, 'cancelled', {
      notes: cancelReason.trim()
        ? `${ord.notes ? `${ord.notes} | ` : ''}Rider Cancelled: ${cancelReason.trim()}`
        : `${ord.notes ? `${ord.notes} | ` : ''}Cancelled by Rider ${activeRider?.name || ''}`,
    });
    appendAuditLog({
      actor: activeRider?.name || 'Rider',
      role: 'Rider',
      category: 'orders',
      action: `Rider Cancelled Order ${ord.id}`,
      detail: cancelReason.trim() || 'Cancelled during active delivery',
    });
    setCancelModalOrderId(null);
    setCancelReason('');
  };

  const toggleSimulateRoute = (ord) => {
    if (simulatingOrderId === ord.id) {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
      setSimulatingOrderId(null);
      return;
    }
    if (simTimerRef.current) clearInterval(simTimerRef.current);
    sound.playPop();
    setSimulatingOrderId(ord.id);

    const dest = ord.customerCoords || {
      lat: RESTAURANT_COORDS.lat + 0.015,
      lng: RESTAURANT_COORDS.lng + 0.022,
    };
    let step = Math.round(((ord.riderLocation?.progressPct || 10) / 100) * 20);

    simTimerRef.current = setInterval(() => {
      step = step >= 20 ? 1 : step + 1;
      const ratio = step / 20;
      const lat = RESTAURANT_COORDS.lat + (dest.lat - RESTAURANT_COORDS.lat) * ratio;
      const lng = RESTAURANT_COORDS.lng + (dest.lng - RESTAURANT_COORDS.lng) * ratio;
      updateOrderRiderLocation(ord.id, {
        lat,
        lng,
        progressPct: Math.round(ratio * 100),
        isSimulating: true,
      });
    }, 2000);
  };

  const toggleRealGPS = (ord) => {
    setGpsError('');
    if (gpsActiveOrderId === ord.id) {
      if (gpsWatchRef.current && navigator.geolocation) {
        navigator.geolocation.clearWatch(gpsWatchRef.current);
      }
      setGpsActiveOrderId(null);
      return;
    }
    if (!navigator.geolocation) {
      setGpsError('Browser GPS is unavailable here. Use "Simulate Route" to test live tracking.');
      return;
    }
    sound.playPop();
    setGpsActiveOrderId(ord.id);
    gpsWatchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        updateOrderRiderLocation(ord.id, {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          progressPct: 50,
          isSimulating: false,
        });
      },
      () => {
        setGpsError('Location permission denied on device. You can still test with "Simulate Live Bike".');
        setGpsActiveOrderId(null);
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
  };

  const standaloneUrl =
    typeof window !== 'undefined'
      ? window.location.hostname === 'localhost'
        ? 'http://localhost:3002/'
        : 'https://riderportal.com/'
      : 'http://localhost:3002/';

  return (
    <main className={`${isStandalone ? 'min-h-screen bg-[#070504] py-6' : ''} max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6`}>
      {/* Live Owner Announcement Banner if active */}
      {ownerSettings?.ownerAnnouncement && (
        <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center gap-3 text-xs text-amber-200">
          <Megaphone className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="flex-1">
            <strong className="text-amber-300 uppercase mr-2">Owner Notice:</strong>
            <span>{ownerSettings.ownerAnnouncement}</span>
          </div>
        </div>
      )}

      {/* Rider Portal Header */}
      <div className="bg-[#120F0D] border border-cyan-500/30 rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          {isStandalone && onExitStandalone && (
            <button
              type="button"
              onClick={onExitStandalone}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-white cursor-pointer"
              title="Back to Full RMS"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Bike className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif font-bold text-2xl text-white">
                {isStandalone ? (rmsCms.riderPortalTitle || 'Flavoro Rider App') : 'Dedicated Rider & Delivery Portal'}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold uppercase border border-cyan-500/30">
                Accept ➔ Picked ➔ On the Way ➔ Delivered & Paid
              </span>
            </div>
            <p className="text-xs text-white/50 mt-0.5">
              {rmsCms.riderPortalSubtitle || 'Accept ready orders to move to Active Deliveries, manage COD given/returned change, mark Paid, or cancel.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeRider?.id || ''}
            onChange={(e) => {
              sound.playPop();
              setSelectedRiderId(e.target.value);
            }}
            className="bg-black/60 border border-cyan-500/40 rounded-xl px-3.5 py-2 text-xs font-bold text-white outline-none"
          >
            {riderProfiles.map((r) => (
              <option key={r.id} value={r.id} className="bg-[#120F0D]">
                🛵 Rider: {r.name} ({r.postTitle || r.role})
              </option>
            ))}
          </select>

          {!isStandalone && (
            <>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(standaloneUrl);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2000);
                }}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-white/80 flex items-center gap-1.5 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
                <span>{copiedLink ? 'Rider Link Copied' : 'Copy Rider App URL'}</span>
              </button>
              <a
                href={standaloneUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Launch Rider Portal ↗</span>
              </a>
            </>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#120F0D] border border-emerald-500/30 rounded-2xl p-4">
          <span className="text-[10px] font-bold uppercase text-white/50 block">New Orders Shown</span>
          <span className="font-serif font-black text-3xl text-emerald-400">{readyToAccept.length}</span>
          <span className="text-[11px] text-white/40 block">Ready for Rider to Accept</span>
        </div>
        <div className="bg-[#120F0D] border border-cyan-500/30 rounded-2xl p-4">
          <span className="text-[10px] font-bold uppercase text-white/50 block">Active Deliveries</span>
          <span className="font-serif font-black text-3xl text-cyan-400">{activeDeliveries.length}</span>
          <span className="text-[11px] text-white/40 block">Accepted / Picked / On the Way</span>
        </div>
        <div className="bg-[#120F0D] border border-white/10 rounded-2xl p-4">
          <span className="text-[10px] font-bold uppercase text-white/50 block">Delivered & Cancelled</span>
          <span className="font-serif font-black text-3xl text-white">{deliveredOrders.length}</span>
          <span className="text-[11px] text-white/40 block">{cancelledOrders.length} cancelled</span>
        </div>
        <div className="bg-[#120F0D] border border-[#FFA000]/30 rounded-2xl p-4">
          <span className="text-[10px] font-bold uppercase text-white/50 block">COD Cash Settled (Paid)</span>
          <span className="font-serif font-black text-3xl text-[#FFA000]">{currency}{codCollectedToday.toFixed(2)}</span>
          <span className="text-[11px] text-white/40 block">Collected by {activeRider?.name}</span>
        </div>
      </div>

      {gpsError && (
        <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs">
          {gpsError}
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
        {[
          { id: 'ready', label: `1. Available Orders (${readyToAccept.length})`, icon: Package },
          { id: 'active', label: `2. Active Deliveries (${activeDeliveries.length})`, icon: Bike },
          { id: 'delivered', label: `3. Delivered, Paid & Cancelled (${deliveredOrders.length + cancelledOrders.length})`, icon: DollarSign },
          { id: 'profiles', label: `4. Rider Profiles & Customer Ratings (${riderReviews.length})`, icon: Star },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sound.playPop();
                setSubTab(tab.id);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                active ? 'bg-cyan-500 text-black shadow-lg' : 'bg-white/[0.05] text-white/60 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. AVAILABLE ORDERS -> ACCEPT ORDER */}
      {subTab === 'ready' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {readyToAccept.length === 0 ? (
            <div className="col-span-full bg-[#120F0D] border border-white/10 rounded-3xl p-12 text-center text-white/45 text-sm">
              No delivery orders waiting to be accepted right now. When management marks an online order &ldquo;Order Ready&rdquo;, it appears here immediately.
            </div>
          ) : (
            readyToAccept.map((ord) => {
              const payStatus = inferPaymentStatus(ord);
              const isPaid = payStatus === 'paid';
              return (
                <div key={ord.id} className="bg-[#120F0D] border border-emerald-500/40 rounded-3xl p-5 space-y-4 shadow-xl flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-lg text-white">{ord.id}</span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                          isPaid ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {isPaid ? 'Bill Paid ✓' : 'COD Cash Order'}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base">{ord.customerName}</h4>
                      {ord.phone && <p className="text-[11px] font-mono text-white/50">{ord.phone}</p>}
                      <p className="text-xs text-white/75 mt-1 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#FF5500] shrink-0 mt-0.5" />
                        <span>{ord.address}</span>
                      </p>
                    </div>
                    <div className="p-3 bg-black/40 rounded-2xl border border-white/5 flex items-center justify-between text-xs">
                      <span className="text-white/60">{ord.paymentMethod}</span>
                      <span className="font-serif font-black text-lg text-[#FFA000]">{currency}{Number(ord.total || 0).toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAcceptOrder(ord)}
                    className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Accept Order ➔ Active Deliveries</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 2. ACTIVE DELIVERIES: PICKED -> ON THE WAY -> DELIVERED -> PAID / CANCELLED + COD CASH CHANGE */}
      {subTab === 'active' && (
        <div className="space-y-6">
          {activeDeliveries.length === 0 ? (
            <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-12 text-center text-white/45 text-sm">
              No active deliveries right now. Go to &ldquo;Available Orders&rdquo; and click <strong>Accept Order</strong> to begin a delivery.
            </div>
          ) : (
            activeDeliveries.map((ord) => {
              const normStage = normalizeOrderStage(ord.status);
              const payStatus = inferPaymentStatus(ord);
              const isAlreadyPaid = payStatus === 'paid';
              const { billTotal, givenStr, givenNum, returnedStr, returnedNum } = getOrderCodValues(ord);
              const isSim = simulatingOrderId === ord.id;
              const isGps = gpsActiveOrderId === ord.id;
              const isCancelling = cancelModalOrderId === ord.id;

              return (
                <div key={ord.id} className="bg-[#120F0D] border border-cyan-500/40 rounded-3xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 shadow-2xl">
                  <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      {/* Header & Step Status Badge */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-xl text-white">{ord.id}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              isAlreadyPaid
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            }`}
                          >
                            {isAlreadyPaid ? 'PAID ✓' : 'COD UNPAID'}
                          </span>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-cyan-500 text-black text-[11px] font-extrabold uppercase">
                          {normStage === 'accepted'
                            ? '1. Accepted (At Counter)'
                            : normStage === 'picked_up'
                            ? '2. Picked Up'
                            : '3. On the Way 🛵'}
                        </span>
                      </div>

                      {/* Explicit Rider Flow Switcher: Picked -> On the Way -> Delivered */}
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => handleMarkPicked(ord)}
                          className={`py-2.5 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                            normStage === 'picked_up'
                              ? 'bg-cyan-500 text-black border-cyan-400 shadow'
                              : normStage === 'on_the_way'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35'
                              : 'bg-white/5 hover:bg-white/10 text-white border-white/15'
                          }`}
                        >
                          <Package className="w-3.5 h-3.5" />
                          <span>Picked</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleMarkOnTheWay(ord)}
                          className={`py-2.5 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                            normStage === 'on_the_way'
                              ? 'bg-[#FF5500] text-white border-[#FFA000] shadow'
                              : 'bg-white/5 hover:bg-white/10 text-white border-white/15'
                          }`}
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>On the Way</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleMarkDelivered(ord, false)}
                          className="py-2.5 px-2 rounded-xl text-xs font-bold border bg-emerald-500/20 hover:bg-emerald-500 hover:text-black text-emerald-300 border-emerald-500/40 flex items-center justify-center gap-1.5 cursor-pointer transition"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Delivered</span>
                        </button>
                      </div>

                      {/* Customer Contact & Address */}
                      <div className="bg-black/40 border border-white/10 rounded-2xl p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-white text-sm">{ord.customerName}</h4>
                          {ord.phone && (
                            <a
                              href={`tel:${ord.phone.replace(/\s+/g, '')}`}
                              className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3" />
                              <span>Call</span>
                            </a>
                          )}
                        </div>
                        <p className="text-xs text-white/80 flex items-start gap-1.5">
                          <MapPin className="w-4 h-4 text-[#FF5500] shrink-0 mt-0.5" />
                          <span>{ord.address}</span>
                        </p>
                        {ord.notes && <p className="text-[11px] text-[#FFA000] font-mono">Note: {ord.notes}</p>}
                      </div>

                      {/* SMART COD vs PRE-PAID BILLING & CHANGE RETURN BOX */}
                      {isAlreadyPaid ? (
                        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-black uppercase text-emerald-300 block">
                              Bill Status: Auto-Selected PAID ✓
                            </span>
                            <span className="text-xs text-white font-bold">
                              {ord.paymentMethod} — No COD Cash Collection Required
                            </span>
                          </div>
                          <span className="font-serif font-black text-2xl text-emerald-300">
                            {currency}{billTotal.toFixed(2)}
                          </span>
                        </div>
                      ) : (
                        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-[10px] font-black uppercase text-amber-300 flex items-center gap-1">
                                <Banknote className="w-3.5 h-3.5" /> COD Cash Collection Required
                              </span>
                              <span className="text-xs text-white/75">{ord.paymentMethod || 'Cash on Delivery (COD)'}</span>
                            </div>
                            <span className="font-serif font-black text-2xl text-[#FFA000]">
                              Bill: {currency}{billTotal.toFixed(2)}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] uppercase font-bold text-white/70 block mb-1">
                                Given Cash by Customer ({currency})
                              </label>
                              <input
                                type="number"
                                min={0}
                                step="0.5"
                                value={givenStr}
                                onChange={(e) => updateCodField(ord, 'given', e.target.value)}
                                placeholder={billTotal.toFixed(2)}
                                className="w-full px-3 py-2 rounded-xl bg-black/70 border border-amber-500/40 text-sm font-mono font-bold text-white focus:border-emerald-400 focus:outline-none"
                              />
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                <button
                                  type="button"
                                  onClick={() => updateCodField(ord, 'given', String(billTotal.toFixed(2)))}
                                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white cursor-pointer"
                                >
                                  Exact
                                </button>
                                {[100, 500, 1000, 5000].map((v) => (
                                  <button
                                    key={v}
                                    type="button"
                                    onClick={() => updateCodField(ord, 'given', String(v))}
                                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 text-[10px] font-mono text-white/80 cursor-pointer"
                                  >
                                    {currency}{v}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label className="text-[10px] uppercase font-bold text-emerald-300 block mb-1">
                                Returned Cash / Change ({currency})
                              </label>
                              <input
                                type="number"
                                min={0}
                                step="0.5"
                                value={returnedStr}
                                onChange={(e) => updateCodField(ord, 'returned', e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-black/70 border border-emerald-500/40 text-sm font-mono font-bold text-emerald-300 focus:outline-none"
                              />
                              <p className="text-[10px] text-white/55 mt-1">
                                {givenNum > billTotal
                                  ? `Return ${currency}${(givenNum - billTotal).toFixed(2)} change to customer`
                                  : givenNum > 0 && givenNum < billTotal
                                  ? `Short by ${currency}${(billTotal - givenNum).toFixed(2)}`
                                  : 'Auto-calculates when given cash > bill'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleMarkPaidOnly(ord)}
                              className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-pointer"
                            >
                              Mark Paid Only ✓
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMarkDelivered(ord, true)}
                              className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-black text-xs uppercase tracking-wider cursor-pointer shadow"
                            >
                              Mark Delivered & Paid ✓
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* GPS, Final Complete & Cancel Controls */}
                    <div className="space-y-2.5 pt-2 border-t border-white/10">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => toggleRealGPS(ord)}
                          className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border ${
                            isGps
                              ? 'bg-emerald-500 text-black border-emerald-400'
                              : 'bg-white/5 hover:bg-white/10 text-white border-white/15'
                          }`}
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>{isGps ? 'Stop Phone GPS' : 'Share Phone GPS'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleSimulateRoute(ord)}
                          className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border ${
                            isSim
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border-cyan-500/35'
                          }`}
                        >
                          {isSim ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{isSim ? 'Stop Demo Ride' : 'Simulate Bike GPS'}</span>
                        </button>
                      </div>

                      {isCancelling ? (
                        <div className="p-3 rounded-2xl bg-red-950/30 border border-red-500/40 space-y-2">
                          <input
                            type="text"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="Reason for cancelling (e.g. Customer unreachable, wrong address)..."
                            className="w-full px-3 py-2 rounded-xl bg-black/70 border border-red-500/40 text-xs text-white focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleConfirmCancel(ord)}
                              className="flex-1 py-2 rounded-xl bg-red-600 text-white font-bold text-xs cursor-pointer"
                            >
                              Confirm Cancel Order
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCancelModalOrderId(null);
                                setCancelReason('');
                              }}
                              className="px-3 py-2 rounded-xl bg-white/10 text-white/70 text-xs cursor-pointer"
                            >
                              Keep Order
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          {isAlreadyPaid && (
                            <button
                              type="button"
                              onClick={() => handleMarkDelivered(ord, true)}
                              className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Mark Delivered (Already Paid ✓)</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setCancelModalOrderId(ord.id);
                              setCancelReason('');
                            }}
                            className={`py-3 px-4 rounded-2xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-red-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                              !isAlreadyPaid ? 'w-full' : ''
                            }`}
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Cancel Order</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right 6 Cols: Live OpenStreetMap */}
                  <div className="lg:col-span-6">
                    <LiveDeliveryMap order={ord} heightClass="h-80 lg:h-full min-h-[340px]" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 3. DELIVERED, PAID & CANCELLED HISTORY */}
      {subTab === 'delivered' && (
        <div className="space-y-6">
          <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
              <h3 className="font-serif font-bold text-xl text-white">Delivered Orders & COD Cash Settlement</h3>
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Paid Cash Collected With {activeRider?.name}: {currency}{codCollectedToday.toFixed(2)}
              </span>
            </div>

            {deliveredOrders.length === 0 ? (
              <p className="text-sm text-white/45 py-8 text-center">No deliveries completed yet today.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-white/80">
                  <thead className="bg-white/[0.04] text-white/50 uppercase font-mono text-[10px]">
                    <tr>
                      <th className="p-3">Order ID</th>
                      <th className="p-3">Customer & Address</th>
                      <th className="p-3">Rider</th>
                      <th className="p-3">Given / Returned Cash</th>
                      <th className="p-3">Payment Status</th>
                      <th className="p-3 text-right">Bill</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {deliveredOrders.map((ord) => {
                      const paySt = inferPaymentStatus(ord);
                      return (
                        <tr key={ord.id} className="hover:bg-white/[0.02]">
                          <td className="p-3 font-mono font-bold text-white">{ord.id}</td>
                          <td className="p-3">
                            <span className="font-bold text-white block">{ord.customerName}</span>
                            <span className="text-[11px] text-white/50">{ord.address}</span>
                          </td>
                          <td className="p-3 text-cyan-300 font-semibold">{ord.assignedRiderName || 'Counter / Standard'}</td>
                          <td className="p-3 font-mono text-[11px]">
                            <div>Given: {currency}{Number(ord.cashGiven ?? ord.amountPaid ?? ord.total ?? 0).toFixed(2)}</div>
                            {Number(ord.cashReturned ?? ord.changeDue ?? 0) > 0 && (
                              <div className="text-emerald-300">Returned: {currency}{Number(ord.cashReturned ?? ord.changeDue).toFixed(2)}</div>
                            )}
                          </td>
                          <td className="p-3">
                            {paySt === 'paid' ? (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase">
                                Paid ✓ ({ord.paymentMethod})
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleMarkPaidOnly(ord)}
                                className="px-2.5 py-1 rounded-full bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-black uppercase cursor-pointer"
                              >
                                Mark Paid Now ✓
                              </button>
                            )}
                          </td>
                          <td className="p-3 text-right font-mono font-bold text-emerald-400">
                            {currency}{Number(ord.total || 0).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {cancelledOrders.length > 0 && (
            <div className="bg-[#120F0D] border border-red-500/25 rounded-3xl p-6 space-y-3">
              <h4 className="font-serif font-bold text-lg text-red-300">Cancelled Delivery Orders ({cancelledOrders.length})</h4>
              <div className="divide-y divide-white/5 text-xs">
                {cancelledOrders.map((ord) => (
                  <div key={ord.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-white mr-2">{ord.id}</span>
                      <span className="text-white/80">{ord.customerName}</span>
                      {ord.notes && <span className="text-red-300/80 ml-2">({ord.notes})</span>}
                    </div>
                    <span className="font-mono text-white/40 line-through">{currency}{Number(ord.total || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. PRIVATE RIDER PROFILES, TIMING STATS & CUSTOMER REVIEWS */}
      {subTab === 'profiles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 4 Cols: Rider Fleet Roster */}
          <div className="lg:col-span-4 bg-[#120F0D] border border-white/[0.08] rounded-3xl p-4 space-y-3 h-fit">
            <div className="flex items-center justify-between px-2">
              <div>
                <h3 className="font-serif font-bold text-base text-white">Delivery Fleet Profiles</h3>
                <p className="text-[10px] text-white/45">Private Admin/Rider view — hidden from public site</p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 text-[10px] font-bold">
                {riderProfiles.length} Riders
              </span>
            </div>

            <div className="space-y-2.5">
              {(isStandalone ? [activeRider].filter(Boolean) : riderProfiles).map((rp) => {
                const st = computeRiderStats(rp.id, orders, riderReviews);
                const selected = (isStandalone ? activeRider?.id : profileRiderId) === rp.id;
                return (
                  <button
                    key={rp.id}
                    type="button"
                    onClick={() => {
                      sound.playPop();
                      setProfileRiderId(rp.id);
                      setEditingProfile(false);
                    }}
                    className={`w-full p-3.5 rounded-2xl border text-left flex items-center gap-3 transition cursor-pointer ${
                      selected
                        ? 'bg-cyan-500/15 border-cyan-500 shadow-lg'
                        : 'bg-black/40 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <img
                      src={rp.avatar}
                      alt={rp.name}
                      className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-sm text-white truncate">{rp.name}</span>
                        <span className="text-xs font-mono font-black text-amber-400 shrink-0">
                          {st.overallAvg} ★
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-cyan-300 block truncate">
                        {rp.vehicle || 'Motorcycle'} {rp.vehiclePlate ? `• ${rp.vehiclePlate}` : ''}
                      </span>
                      <span className="text-[10px] text-white/50 block">
                        {st.completedCount} Drops • {st.onTimePct}% On-Time • {st.reviewsCount} Reviews
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 8 Cols: Full Rider Profile & Reviews Dossier */}
          {(() => {
            const targetId = isStandalone ? activeRider?.id : profileRiderId;
            const rp = riderProfiles.find((r) => r.id === targetId) || riderProfiles[0];
            if (!rp) return null;
            const rStats = computeRiderStats(rp.id, orders, riderReviews);
            const cleanPhone = (rp.phone || '').replace(/[^\d+]/g, '');
            const waPhone = cleanPhone.replace(/^\+/, '');

            return (
              <div className="lg:col-span-8 space-y-5">
                {/* Identity & Contact Card */}
                <div className="bg-[#120F0D] border border-cyan-500/30 rounded-3xl p-6 space-y-5 shadow-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={rp.avatar}
                        alt={rp.name}
                        className="w-20 h-20 rounded-2xl object-cover border-2 border-cyan-400/50 shadow-xl"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-serif font-black text-2xl text-white">{rp.name}</h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-black uppercase flex items-center gap-1">
                            <UserCheck className="w-3 h-3" /> {rp.hotBagVerified !== false ? 'Verified Thermal Bag Rider' : 'Active Rider'}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-cyan-300 mt-0.5">
                          {rp.postTitle || 'Delivery Rider'} • {rp.vehicle || 'Honda CD-70'} {rp.vehiclePlate ? `(${rp.vehiclePlate})` : ''}
                        </p>
                        <p className="text-[11px] text-white/50 mt-0.5">
                          Joined: {rp.joiningDate || '2023-08-05'} • Zones: {rp.deliveryZones || 'Multan City All Zones'}
                        </p>
                      </div>
                    </div>

                    {!isStandalone && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          if (editingProfile) {
                            setEditingProfile(false);
                          } else {
                            setProfileDraft({
                              phone: rp.phone || '',
                              email: rp.email || '',
                              cnic: rp.cnic || '',
                              address: rp.address || '',
                              vehicle: rp.vehicle || '',
                              vehiclePlate: rp.vehiclePlate || '',
                              licenseNumber: rp.licenseNumber || '',
                              deliveryZones: rp.deliveryZones || '',
                              emergencyContactName: rp.emergencyContactName || '',
                              emergencyContactPhone: rp.emergencyContactPhone || '',
                              bio: rp.bio || '',
                              hotBagVerified: rp.hotBagVerified !== false,
                            });
                            setEditingProfile(true);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-cyan-500 hover:text-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{editingProfile ? 'Cancel Edit' : 'Edit Rider Details'}</span>
                      </button>
                    )}
                  </div>

                  {/* Quick Contact Buttons */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                    {cleanPhone && (
                      <a
                        href={`tel:${cleanPhone}`}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call {rp.phone}</span>
                      </a>
                    )}
                    {waPhone && (
                      <a
                        href={`https://wa.me/${waPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-green-500/15 hover:bg-green-500/25 border border-green-500/35 text-green-300 text-xs font-bold flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp Rider</span>
                      </a>
                    )}
                    {rp.email && (
                      <a
                        href={`mailto:${rp.email}`}
                        className="px-3.5 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/35 text-blue-300 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{rp.email}</span>
                      </a>
                    )}
                  </div>

                  {/* Inline Admin Rider Info Editor */}
                  {editingProfile && (
                    <div className="p-4 rounded-2xl bg-black/55 border border-cyan-500/35 space-y-3">
                      <span className="text-xs font-bold text-cyan-300 block uppercase">Update Complete Rider Information</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="text-[10px] text-white/50 block mb-1">Phone</label>
                          <input
                            type="text"
                            value={profileDraft.phone || ''}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, phone: e.target.value }))}
                            className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-white/50 block mb-1">CNIC / National ID</label>
                          <input
                            type="text"
                            value={profileDraft.cnic || ''}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, cnic: e.target.value }))}
                            className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-white/50 block mb-1">Driving License #</label>
                          <input
                            type="text"
                            value={profileDraft.licenseNumber || ''}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, licenseNumber: e.target.value }))}
                            className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-white/50 block mb-1">Vehicle / Bike Model</label>
                          <input
                            type="text"
                            value={profileDraft.vehicle || ''}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, vehicle: e.target.value }))}
                            className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-white/50 block mb-1">Bike Number Plate</label>
                          <input
                            type="text"
                            value={profileDraft.vehiclePlate || ''}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, vehiclePlate: e.target.value }))}
                            className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-white/50 block mb-1">Delivery Zones Covered</label>
                          <input
                            type="text"
                            value={profileDraft.deliveryZones || ''}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, deliveryZones: e.target.value }))}
                            className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-white/50 block mb-1">Home Address</label>
                          <input
                            type="text"
                            value={profileDraft.address || ''}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, address: e.target.value }))}
                            className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-white/50 block mb-1">Emergency Contact Name</label>
                          <input
                            type="text"
                            value={profileDraft.emergencyContactName || ''}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, emergencyContactName: e.target.value }))}
                            className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-white/50 block mb-1">Emergency Phone</label>
                          <input
                            type="text"
                            value={profileDraft.emergencyContactPhone || ''}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, emergencyContactPhone: e.target.value }))}
                            className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white font-mono"
                          />
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={profileDraft.bio || ''}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, bio: e.target.value }))}
                        placeholder="Rider summary, route familiarity, shift history..."
                        className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs text-emerald-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!profileDraft.hotBagVerified}
                            onChange={(e) => setProfileDraft((p) => ({ ...p, hotBagVerified: e.target.checked }))}
                            className="accent-emerald-400"
                          />
                          <span>Thermal Hot-Bag & Uniform Verified</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playChime();
                            saveStaffMember({ ...rp, ...profileDraft });
                            if (setOrders) setOrders([...orders]);
                            setEditingProfile(false);
                          }}
                          className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-bold text-xs cursor-pointer"
                        >
                          Save Rider Profile ✓
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Written Private Rider Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs pt-2 border-t border-white/10">
                    <div className="p-3 rounded-2xl bg-black/40 border border-white/5">
                      <span className="text-[10px] uppercase text-white/45 block">CNIC / ID</span>
                      <span className="font-mono font-bold text-white">{rp.cnic || '—'}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-black/40 border border-white/5">
                      <span className="text-[10px] uppercase text-white/45 block">Driving License</span>
                      <span className="font-mono font-bold text-cyan-300">{rp.licenseNumber || 'Verified Bike Lic.'}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-black/40 border border-white/5">
                      <span className="text-[10px] uppercase text-white/45 block">Vehicle & Plate</span>
                      <span className="font-bold text-white">{rp.vehicle || 'Bike'} • {rp.vehiclePlate || '—'}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-black/40 border border-white/5">
                      <span className="text-[10px] uppercase text-white/45 block">Emergency Contact</span>
                      <span className="text-amber-300 font-semibold block truncate">
                        {rp.emergencyContactName || '—'} ({rp.emergencyContactPhone || '—'})
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-white/75 bg-black/40 p-3.5 rounded-2xl border border-white/5 leading-relaxed">
                    <strong className="text-white/90 mr-1.5">Address & Bio:</strong>
                    {rp.address ? `${rp.address} — ` : ''}{rp.bio || 'Dedicated restaurant delivery rider.'}
                  </p>
                </div>

                {/* Live Delivery Timing, Performance & 5-Criteria Rating Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-[#120F0D] border border-amber-500/30 rounded-2xl p-4 text-center">
                    <span className="text-[10px] uppercase text-white/50 block">Customer Rating</span>
                    <span className="font-serif font-black text-3xl text-amber-400">{rStats.overallAvg} ★</span>
                    <span className="text-[10px] text-white/45 block">{rStats.reviewsCount} verified reviews</span>
                  </div>
                  <div className="bg-[#120F0D] border border-emerald-500/30 rounded-2xl p-4 text-center">
                    <span className="text-[10px] uppercase text-white/50 block">On-Time Rate</span>
                    <span className="font-serif font-black text-3xl text-emerald-400">{rStats.onTimePct}%</span>
                    <span className="text-[10px] text-white/45 block">Avg {rStats.avgDeliveryMins} mins/drop</span>
                  </div>
                  <div className="bg-[#120F0D] border border-cyan-500/30 rounded-2xl p-4 text-center">
                    <span className="text-[10px] uppercase text-white/50 block">Deliveries Done</span>
                    <span className="font-serif font-black text-3xl text-cyan-400">{rStats.completedCount}</span>
                    <span className="text-[10px] text-white/45 block">{rStats.cancelledCount} cancelled</span>
                  </div>
                  <div className="bg-[#120F0D] border border-white/10 rounded-2xl p-4 text-center">
                    <span className="text-[10px] uppercase text-white/50 block">COD Cash Settled</span>
                    <span className="font-serif font-black text-3xl text-white">{currency}{rStats.codCollected.toFixed(0)}</span>
                    <span className="text-[10px] text-white/45 block">Verified payments</span>
                  </div>
                </div>

                {/* 5-Axis Rating Bars & Customer Praise Badges */}
                <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <h4 className="font-serif font-bold text-lg text-white flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-400" />
                      <span>Behavior, Timing & Service Scorecard</span>
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: 'Behavior & Politeness', score: rStats.behaviorAvg, color: 'bg-emerald-400' },
                      { label: 'Delivery Timing & Speed', score: rStats.timingAvg, color: 'bg-cyan-400' },
                      { label: 'Food Care & Hot Bag Handling', score: rStats.handlingAvg, color: 'bg-[#FF5500]' },
                      { label: 'Communication & Phone Courtesy', score: rStats.communicationAvg, color: 'bg-blue-400' },
                      { label: 'COD Cash / Exact Change Handling', score: rStats.cashHandlingAvg, color: 'bg-amber-400' },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-white/80 font-semibold">{row.label}</span>
                          <span className="font-mono font-black text-amber-300">{row.score} / 5.0 ★</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <div className={`h-full ${row.color}`} style={{ width: `${(row.score / 5) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {rStats.topTags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                      <span className="text-[11px] font-bold uppercase text-white/45 mr-1 self-center">Customer Tags:</span>
                      {rStats.topTags.map(([tag, count]) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-bold"
                        >
                          {tag} • {count}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* All Customer Review Comments for This Rider */}
                <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-4">
                  <h4 className="font-serif font-bold text-lg text-white">
                    Customer Reviews for {rp.name} ({rStats.reviews.length})
                  </h4>
                  {rStats.reviews.length === 0 ? (
                    <p className="text-xs text-white/45 py-4 text-center">
                      No customer rider reviews logged yet. Customers can rate their rider on `/track-order` right after delivery!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {rStats.reviews.map((rev) => (
                        <div key={rev.id} className="p-4 rounded-2xl bg-black/45 border border-white/10 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-sm text-white mr-2">{rev.customerName}</span>
                              <span className="font-mono text-[11px] text-cyan-300">Order {rev.orderId}</span>
                              {rev.deliveryMinutes && (
                                <span className="ml-2 text-[10px] font-mono text-white/45">
                                  ({rev.deliveryMinutes} mins delivery)
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-black">
                                {rev.overallRating}.0 ★
                              </span>
                              {!isStandalone && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    sound.playPop();
                                    setRiderReviews(deleteRiderReview(rev.id));
                                  }}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/45 hover:text-red-300 cursor-pointer"
                                  title="Delete Review"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 text-[10px] font-mono text-white/60">
                            <span>Behavior: <strong className="text-emerald-300">{rev.behaviorRating}★</strong></span>
                            <span>Timing: <strong className="text-cyan-300">{rev.timingRating}★</strong></span>
                            <span>Handling: <strong className="text-amber-300">{rev.handlingRating}★</strong></span>
                            <span>Comms: <strong className="text-blue-300">{rev.communicationRating}★</strong></span>
                            <span>Cash: <strong className="text-white">{rev.cashHandlingRating}★</strong></span>
                          </div>

                          {rev.tags && rev.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {rev.tags.map((tg, i) => (
                                <span key={i} className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-white/75">
                                  ✓ {tg}
                                </span>
                              ))}
                            </div>
                          )}

                          {rev.comment && (
                            <p className="text-xs text-white/85 bg-white/[0.03] p-2.5 rounded-xl border border-white/5">
                              “{rev.comment}”
                            </p>
                          )}
                          {rev.tipNote && (
                            <p className="text-[11px] text-emerald-300 font-semibold">
                              Appreciation Note: {rev.tipNote}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </main>
  );
}
