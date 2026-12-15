import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, MapPin, Bike, Car, ArrowLeft, CreditCard } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  promoDiscountActive,
  onTogglePromo,
  onCheckout,
  onOpenTrackOrder,
  ownerSettings,
}) {
  const [step, setStep] = useState('cart'); // 'cart' | 'details'
  const [orderMode, setOrderMode] = useState('online_delivery'); // 'online_delivery' | 'online_pickup'
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const ordersPaused = ownerSettings && ownerSettings.acceptOnlineOrders === false;
  const subtotal = cart.reduce((acc, item) => acc + item.usd * item.qty, 0);
  const discount = promoDiscountActive ? subtotal * 0.5 : 0;
  const discountedSub = Math.max(0, subtotal - discount);
  const rawDelFee = Number(ownerSettings?.deliveryFee || 0);
  const freeAbove = Number(ownerSettings?.freeDeliveryAbove || 0);
  const deliveryFee =
    orderMode === 'online_delivery' && rawDelFee > 0 && (freeAbove <= 0 || subtotal < freeAbove)
      ? rawDelFee
      : 0;
  const taxEnabled = Boolean(ownerSettings?.autoApplyGst);
  const taxRate = Number(ownerSettings?.taxRate ?? 16) || 0;
  const taxAmount = taxEnabled && subtotal > 0 ? Math.round(discountedSub * (taxRate / 100) * 100) / 100 : 0;
  const autoExtras = subtotal > 0
    ? (ownerSettings?.chargeTemplates || [])
        .filter((t) => t.enabledByDefault && (t.appliesTo === 'all' || t.appliesTo === orderMode))
        .map((t) => ({
          id: t.id,
          label: t.label,
          amount:
            t.type === 'pct'
              ? Math.round(discountedSub * (Number(t.value || 0) / 100) * 100) / 100
              : Math.round(Number(t.value || 0) * 100) / 100,
        }))
    : [];
  const autoExtrasTotal = autoExtras.reduce((s, c) => s + c.amount, 0);
  const total = Math.max(0, Math.round((discountedSub + taxAmount + deliveryFee + autoExtrasTotal) * 100) / 100);

  const handleConfirmPlaceOrder = (e) => {
    e.preventDefault();
    onCheckout({
      type: orderMode,
      customerName: customerName.trim() || 'Online Guest',
      phone: phone.trim() || '+92 300 0000000',
      address:
        orderMode === 'online_delivery'
          ? address.trim() || 'Express Delivery • Multan'
          : address.trim() || 'Self Pickup at Counter',
      paymentMethod,
      notes: notes.trim(),
    });
    setStep('cart');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => {
          setStep('cart');
          onClose();
        }}
        className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Slide-over Drawer */}
      <aside className="fixed top-0 right-0 z-[80] h-full w-full max-w-md bg-obsidian-900 border-l border-white/10 shadow-2xl flex flex-col transition-transform duration-300 ease-out animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between bg-obsidian-950">
          <div className="flex items-center gap-2.5">
            {step === 'details' ? (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-white cursor-pointer"
                title="Back to cart"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <ShoppingBag className="w-5 h-5 text-tangerine-500" />
            )}
            <h3 className="font-serif text-lg font-bold text-white">
              {step === 'details' ? 'Delivery & Checkout' : 'Your Order'}
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-tangerine-500/20 text-tangerine-400 text-xs font-extrabold">
              {cart.reduce((sum, item) => sum + item.qty, 0)} items
            </span>
          </div>
          <button
            onClick={() => {
              setStep('cart');
              onClose();
            }}
            className="p-1.5 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {step === 'details' && cart.length > 0 ? (
          <form id="checkout-details-form" onSubmit={handleConfirmPlaceOrder} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {/* Delivery vs Pickup Switch */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setOrderMode('online_delivery')}
                className={`py-3 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                  orderMode === 'online_delivery'
                    ? 'bg-tangerine-500 text-obsidian-950 border-tangerine-500'
                    : 'bg-obsidian-850 text-white/70 border-white/10 hover:text-white'
                }`}
              >
                <Bike className="w-4 h-4" />
                <span>Home Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderMode('online_pickup')}
                className={`py-3 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                  orderMode === 'online_pickup'
                    ? 'bg-tangerine-500 text-obsidian-950 border-tangerine-500'
                    : 'bg-obsidian-850 text-white/70 border-white/10 hover:text-white'
                }`}
              >
                <Car className="w-4 h-4" />
                <span>Self Pickup</span>
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-stone-300 block mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Hamza Tariq"
                  className="w-full bg-obsidian-850 border border-white/15 focus:border-tangerine-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-300 block mb-1">Mobile Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +92 300 1234567"
                  className="w-full bg-obsidian-850 border border-white/15 focus:border-tangerine-500 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-300 block mb-1">
                  {orderMode === 'online_delivery' ? 'Full Delivery Address / Street & Block *' : 'Vehicle / Pickup Note (Optional)'}
                </label>
                <textarea
                  rows={2}
                  required={orderMode === 'online_delivery'}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={
                    orderMode === 'online_delivery'
                      ? 'House #, Street, Sector / Colony, Near Famous Landmark, Multan'
                      : 'e.g. Arriving in White Corolla at 8:30 PM'
                  }
                  className="w-full bg-obsidian-850 border border-white/15 focus:border-tangerine-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-300 block mb-1">Payment Method</label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-tangerine-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-obsidian-850 border border-white/15 focus:border-tangerine-500 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white outline-none"
                  >
                    <option value="Cash on Delivery">Cash on Delivery (Pay Rider)</option>
                    <option value="Online Card (Paid)">Online Credit / Debit Card</option>
                    <option value="JazzCash / EasyPaisa">JazzCash / EasyPaisa Transfer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-300 block mb-1">Kitchen / Rider Note (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Make spicy, ring main doorbell..."
                  className="w-full bg-obsidian-850 border border-white/15 focus:border-tangerine-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                />
              </div>
            </div>
          </form>
        ) : (
          /* Cart Items Container */
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3.5 no-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 text-[#CFC8C0]">
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-7 h-7 text-tangerine-500" />
                </div>
                <p className="font-serif text-lg font-bold text-white">Your cart is empty</p>
                <p className="text-xs text-[#CFC8C0] mt-1 max-w-[230px]">
                  Click any dish from our Menu boards to add it to your order.
                </p>
                {onOpenTrackOrder && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenTrackOrder();
                    }}
                    className="mt-5 px-5 py-2.5 rounded-full bg-white/10 hover:bg-tangerine-500 hover:text-obsidian-950 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Track My Placed Order</span>
                  </button>
                )}
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3.5 p-3 rounded-2xl bg-obsidian-850 border border-white/10"
                >
                  <img
                    src={item.img}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-tangerine-500/30"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{item.name}</p>
                    <p className="text-xs text-golden-400 font-semibold">{item.priceDisplay} each</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="w-6 h-6 rounded-md bg-white/10 hover:bg-tangerine-500 hover:text-obsidian-950 text-white font-bold text-xs flex items-center justify-center transition cursor-pointer"
                      >
                        −
                      </button>
                      <span className="text-xs font-bold text-white w-5 text-center">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="w-6 h-6 rounded-md bg-white/10 hover:bg-tangerine-500 hover:text-obsidian-950 text-white font-bold text-xs flex items-center justify-center transition cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label="Remove item"
                    className="p-1.5 text-stone-400 hover:text-tangerine-500 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Footer Billing Area */}
        <div className="p-6 border-t border-white/10 bg-obsidian-950 space-y-4">
          {step === 'cart' && (
            <div className="p-3.5 rounded-2xl bg-obsidian-850 border border-white/10 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white">Special Promo (50% OFF)</p>
                <p className="text-[11px] text-golden-400">Coupon code: FLAVORO50</p>
              </div>
              <button
                type="button"
                onClick={onTogglePromo}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  promoDiscountActive
                    ? 'bg-emerald-500 text-obsidian-950'
                    : 'bg-tangerine-500 hover:bg-tangerine-400 text-obsidian-950'
                }`}
              >
                {promoDiscountActive ? 'Applied ✓' : 'Apply'}
              </button>
            </div>
          )}

          {/* Pricing Totals */}
          {ordersPaused && (
            <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-semibold">
              {ownerSettings?.maintenanceNotice || 'Online ordering is temporarily paused.'}
            </div>
          )}
          <div className="space-y-1.5 text-xs text-stone-300">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-white">${subtotal.toFixed(2)}</span>
            </div>
            {deliveryFee > 0 && (
              <div className="flex justify-between text-stone-300">
                <span>Delivery Fee</span>
                <span className="font-bold text-white">+${deliveryFee.toFixed(2)}</span>
              </div>
            )}
            {taxAmount > 0 && (
              <div className="flex justify-between text-stone-300">
                <span>GST / Tax ({taxRate}%)</span>
                <span className="font-bold text-white">+${taxAmount.toFixed(2)}</span>
              </div>
            )}
            {autoExtras.map((ex) => (
              <div key={ex.id} className="flex justify-between text-stone-300">
                <span>{ex.label}</span>
                <span className="font-bold text-white">+${ex.amount.toFixed(2)}</span>
              </div>
            ))}
            {promoDiscountActive && (
              <div className="flex justify-between text-emerald-400">
                <span>Special 50% Discount</span>
                <span className="font-bold">-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-white/10">
              <span>Total Bill</span>
              <span className="text-base text-tangerine-400">${total.toFixed(2)}</span>
            </div>
          </div>

          {step === 'details' && cart.length > 0 ? (
            <button
              type="submit"
              form="checkout-details-form"
              disabled={ordersPaused}
              className="btn-shine w-full py-3.5 rounded-2xl bg-gradient-to-r from-tangerine-500 to-tangerine-600 hover:from-tangerine-400 hover:to-tangerine-500 disabled:opacity-40 disabled:cursor-not-allowed text-obsidian-950 font-extrabold text-sm text-center shadow-orange-glow transition-all active:scale-98 cursor-pointer"
            >
              {ordersPaused ? 'Online Ordering Paused' : `Confirm & Place Order ($${total.toFixed(2)}) →`}
            </button>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                disabled={ordersPaused && cart.length > 0}
                onClick={() => {
                  if (cart.length === 0) {
                    onCheckout();
                  } else {
                    setStep('details');
                  }
                }}
                className="btn-shine w-full py-3.5 rounded-2xl bg-gradient-to-r from-tangerine-500 to-tangerine-600 hover:from-tangerine-400 hover:to-tangerine-500 disabled:opacity-40 disabled:cursor-not-allowed text-obsidian-950 font-extrabold text-sm text-center shadow-orange-glow transition-all active:scale-98 cursor-pointer"
              >
                {ordersPaused ? 'Online Ordering Paused' : `Proceed to Checkout ($${total.toFixed(2)})`}
              </button>
              {onOpenTrackOrder && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenTrackOrder();
                  }}
                  className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/75 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-tangerine-400" />
                  <span>Already Ordered? Track Live Order</span>
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
