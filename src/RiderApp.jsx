import React, { useState, useEffect, useMemo } from 'react';
import { Bike, Lock, RefreshCw, Radio, ShieldCheck, KeyRound } from 'lucide-react';
import {
  getOrders,
  updateOrderStatus,
  getStaffDirectory,
  getWebsiteCMS,
  subscribeRMS,
  hydrateFromSyncServer,
} from './services/restaurantStore';
import RiderPortalTab from './components/rms/RiderPortalTab';
import ToastStack from './components/flavoro/ToastStack';
import { sound } from './utils/audio';

export default function RiderApp() {
  const [orders, setOrders] = useState(() => getOrders());
  const [staffDirectory, setStaffDirectory] = useState(() => getStaffDirectory());
  const [cms, setCms] = useState(() => getWebsiteCMS());
  const [isLocked, setIsLocked] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toasts, setToasts] = useState([]);

  const riderList = useMemo(() => {
    const tagged = staffDirectory.filter(
      (s) => s.isRider || (s.postTitle || '').toLowerCase().includes('rider')
    );
    return tagged.length > 0 ? tagged : staffDirectory;
  }, [staffDirectory]);

  const [currentRider, setCurrentRider] = useState(() => riderList[0] || staffDirectory[0]);

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  useEffect(() => {
    hydrateFromSyncServer();
    const unsub = subscribeRMS((event) => {
      if (
        event === 'NEW_ORDER' ||
        event === 'ORDER_UPDATED' ||
        event === 'ORDER_EDITED' ||
        event === 'ORDER_DELETED' ||
        event === 'RIDER_LOCATION_UPDATED' ||
        event === 'STORAGE_SYNC'
      ) {
        setOrders(getOrders());
      }
      if (event === 'STAFF_DIRECTORY_UPDATED') {
        setStaffDirectory(getStaffDirectory());
      }
      if (event === 'CMS_UPDATED') {
        setCms(getWebsiteCMS());
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (cms?.brandName) {
      document.title = `${cms.brandName} | Rider Delivery Portal`;
    }
  }, [cms?.brandName]);

  const handleUpdateStatus = (orderId, newStatus, meta = {}) => {
    sound.playChime();
    const updated = updateOrderStatus(orderId, newStatus, meta);
    setOrders(updated);
    if (newStatus === 'picked_up') {
      showToast(`Order ${orderId} picked up! Customer tracker & map updated live.`, 'success');
    } else if (newStatus === 'completed') {
      showToast(`Order ${orderId} marked Delivered!`, 'success');
    }
  };

  const handleManualSync = async () => {
    sound.playPop();
    setIsRefreshing(true);
    await hydrateFromSyncServer();
    setOrders(getOrders());
    setStaffDirectory(getStaffDirectory());
    setTimeout(() => setIsRefreshing(false), 350);
  };

  const handlePinUnlock = (pinValue) => {
    const match = staffDirectory.find((s) => s.pin === pinValue);
    if (match) {
      sound.playChime();
      setCurrentRider(match);
      setIsLocked(false);
      setEnteredPin('');
      setPinError('');
    } else {
      setPinError('Invalid 4-digit Rider PIN. (Default Rider Ali Raza: 5555)');
      setTimeout(() => setEnteredPin(''), 900);
    }
  };

  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#070504] text-white flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#120F0D] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 mx-auto flex items-center justify-center text-cyan-400">
              <Bike className="w-7 h-7" />
            </div>
            <h1 className="font-serif font-bold text-2xl text-white">Rider App Login</h1>
            <p className="text-xs text-white/50">
              Tap your rider badge or enter your 4-digit PIN (Ali Raza PIN: <span className="font-mono text-cyan-300">5555</span>).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {riderList.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handlePinUnlock(r.pin)}
                className="p-3 rounded-2xl bg-white/[0.04] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-500/40 flex items-center gap-2.5 text-left cursor-pointer transition"
              >
                <img src={r.avatar} alt={r.name} className="w-9 h-9 rounded-xl object-cover" />
                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate">{r.name}</span>
                  <span className="text-[10px] font-mono text-cyan-300">{r.postTitle || r.role}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-center gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full border transition-all ${
                    enteredPin.length > idx ? 'bg-cyan-400 border-cyan-400 scale-110' : 'bg-black/60 border-white/20'
                  }`}
                />
              ))}
            </div>
            {pinError && <p className="text-[11px] text-red-400 text-center">{pinError}</p>}
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => {
                    sound.playPop();
                    if (enteredPin.length < 4) {
                      const next = enteredPin + String(digit);
                      setEnteredPin(next);
                      if (next.length === 4) handlePinUnlock(next);
                    }
                  }}
                  className="h-12 rounded-xl bg-white/[0.05] hover:bg-white/10 font-mono text-lg font-bold text-white cursor-pointer"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setEnteredPin('');
                  setPinError('');
                }}
                className="h-12 rounded-xl bg-white/[0.02] text-xs font-bold text-white/50 cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playPop();
                  if (enteredPin.length < 4) {
                    const next = enteredPin + '0';
                    setEnteredPin(next);
                    if (next.length === 4) handlePinUnlock(next);
                  }
                }}
                className="h-12 rounded-xl bg-white/[0.05] hover:bg-white/10 font-mono text-lg font-bold text-white cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setEnteredPin((p) => p.slice(0, -1))}
                className="h-12 rounded-xl bg-white/[0.02] text-xs font-bold text-white/50 cursor-pointer"
              >
                <KeyRound className="w-4 h-4 mx-auto" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070504] text-white font-sans antialiased">
      {/* Standalone Top Header for Separate Rider Domain / URL */}
      <header className="sticky top-0 z-40 bg-[#0B0908]/95 backdrop-blur-xl border-b border-cyan-500/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {cms?.navbar?.logoUrl ? (
              <img
                src={cms.navbar.logoUrl}
                alt={cms.brandName || 'Rider Portal'}
                className="h-9 w-auto max-w-[120px] rounded-lg object-contain border border-white/10"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                <Bike className="w-5 h-5" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-lg text-white">
                  {cms?.brandName || 'Flavoro'} Rider Portal
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[10px] font-bold">
                  <Radio className="w-3 h-3 animate-pulse" />
                  Live Connected
                </span>
              </div>
              <span className="text-[10px] text-white/45 font-mono block">
                Dedicated Rider App URL • Zero Admin / Customer Overlap
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-bold text-white">{currentRider?.name || 'Ali Raza'}</span>
              <span className="text-[10px] font-mono text-cyan-300">({currentRider?.postTitle || 'Rider'})</span>
            </div>

            <button
              type="button"
              onClick={handleManualSync}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 cursor-pointer"
              title="Refresh Orders & GPS"
            >
              <RefreshCw className={`w-4 h-4 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playPop();
                setIsLocked(true);
              }}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Switch Rider / PIN</span>
            </button>
          </div>
        </div>
      </header>

      <div className="py-6">
        <RiderPortalTab
          orders={orders}
          setOrders={setOrders}
          onUpdateStatus={handleUpdateStatus}
          currentStaff={currentRider}
          cms={cms}
          isStandalone
        />
      </div>

      <ToastStack toasts={toasts} />
    </div>
  );
}
