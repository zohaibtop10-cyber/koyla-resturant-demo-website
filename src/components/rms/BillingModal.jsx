import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Receipt,
  Printer,
  CheckCircle2,
  Plus,
  Minus,
  Trash2,
  Search,
  DollarSign,
  Percent,
  CreditCard,
  Wallet,
  Save,
} from 'lucide-react';
import { MENU_ITEMS } from '../flavoro/FullMenuCatalog';
import {
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  DEFAULT_CHARGE_TEMPLATES,
  calculateOrderBill,
  inferPaymentStatus,
  isPhysicalOrderType,
  settleOrderBill,
  updateOrderStatus,
  appendAuditLog,
  getOwnerSettings,
} from '../../services/restaurantStore';
import OrderBillBuilder from './OrderBillBuilder';
import { sound } from '../../utils/audio';

export default function BillingModal({
  order,
  onClose,
  websiteCMS = {},
  ownerSettings,
  currentStaff,
  customDishes = [],
  onBillSaved,
}) {
  const settings = ownerSettings || getOwnerSettings();
  const currency = settings?.currencySymbol || '$';
  const isOwner =
    currentStaff?.roleKey === 'owner' ||
    currentStaff?.role === 'Owner' ||
    currentStaff?.role === 'Owner & Founder';
  const maxDiscountPct = Number(settings?.maxStaffDiscountPct ?? 10);

  const [items, setItems] = useState([]);
  const [discountType, setDiscountType] = useState('fixed');
  const [discountValue, setDiscountValue] = useState(0);
  const [taxEnabled, setTaxEnabled] = useState(false);
  const [taxRate, setTaxRate] = useState(Number(settings?.taxRate ?? 16));
  const [serviceChargeEnabled, setServiceChargeEnabled] = useState(false);
  const [serviceChargeRate, setServiceChargeRate] = useState(Number(settings?.serviceChargeRate ?? 0));
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [extraCharges, setExtraCharges] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('unpaid');
  const [amountPaid, setAmountPaid] = useState('');
  const [billingNotes, setBillingNotes] = useState('');
  const [markOrderCompleteOnPay, setMarkOrderCompleteOnPay] = useState(true);
  const [dishSearch, setDishSearch] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    if (!order) return;
    setItems((order.items || []).map((it) => ({ ...it })));
    setDiscountType(order.discountType || 'fixed');
    setDiscountValue(Number(order.discountValue ?? order.discount ?? 0) || 0);
    setTaxEnabled(Boolean(order.taxEnabled));
    setTaxRate(Number(order.taxRate ?? settings?.taxRate ?? 16) || 0);
    const defaultScRate = Number(order.serviceChargeRate ?? settings?.serviceChargeRate ?? 0) || 0;
    setServiceChargeEnabled(
      order.serviceChargeEnabled !== undefined
        ? Boolean(order.serviceChargeEnabled)
        : order.type === 'dine_in' && defaultScRate > 0
    );
    setServiceChargeRate(defaultScRate);
    setDeliveryFee(Number(order.deliveryFee ?? 0) || 0);
    setExtraCharges(Array.isArray(order.extraCharges) ? order.extraCharges.map((c) => ({ ...c })) : []);
    setPaymentMethod(order.paymentMethod || (isPhysicalOrderType(order.type) ? 'Cash' : 'Cash on Delivery (COD)'));
    const initPayStatus = inferPaymentStatus(order);
    setPaymentStatus(initPayStatus);
    setAmountPaid(order.amountPaid > 0 ? String(order.amountPaid) : '');
    setBillingNotes(order.billingNotes || '');
    setDishSearch('');
    setSavedNotice('');
  }, [order]);

  const allDishes = useMemo(() => [...(customDishes || []), ...(MENU_ITEMS || [])], [customDishes]);
  const quickDishes = useMemo(() => {
    const q = dishSearch.trim().toLowerCase();
    if (!q) return [];
    return allDishes.filter((d) => d.name.toLowerCase().includes(q)).slice(0, 6);
  }, [allDishes, dishSearch]);

  if (!order) return null;

  const bill = calculateOrderBill(
    order,
    {
      items,
      discountType,
      discountValue,
      taxEnabled,
      taxRate,
      serviceChargeEnabled,
      serviceChargeRate,
      deliveryFee,
      extraCharges,
      paymentStatus,
      amountPaid: amountPaid === '' ? 0 : Number(amountPaid),
    },
    settings
  );

  const invoiceNo = order.invoiceNumber || `INV-${order.id.replace(/[^0-9A-Z]/g, '').slice(-5)}`;
  const isPhysical = isPhysicalOrderType(order.type);

  const effectiveDiscountPct =
    bill.subtotal > 0 ? Math.round((bill.discountAmount / bill.subtotal) * 1000) / 10 : 0;
  const exceedsStaffCap = !isOwner && effectiveDiscountPct > maxDiscountPct;

  const handleQtyDelta = (idx, delta) => {
    sound.playPop();
    setItems((prev) =>
      prev
        .map((it, k) => (k === idx ? { ...it, qty: Number(it.qty || 1) + delta } : it))
        .filter((it) => Number(it.qty || 0) > 0)
    );
  };

  const handleAddQuickDish = (dish) => {
    sound.playPop();
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === dish.id);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, qty: Number(i.qty || 1) + 1 } : i));
      }
      return [...prev, { id: dish.id, name: dish.name, price: Number(dish.price || 10), qty: 1 }];
    });
    setDishSearch('');
  };

  const persistBill = (targetStatusOverride = null, alsoCompleteOrder = false) => {
    if (exceedsStaffCap) {
      setSavedNotice(`Discount (${effectiveDiscountPct}%) exceeds Owner cap of ${maxDiscountPct}%. Ask Owner to approve.`);
      return;
    }
    sound.playChime();
    const finalPayStatus = targetStatusOverride || paymentStatus;
    const paidAmountNum =
      amountPaid !== ''
        ? Number(amountPaid)
        : finalPayStatus === 'paid'
        ? bill.grandTotal
        : 0;
    const finalChange = Math.max(0, Math.round((paidAmountNum - bill.grandTotal) * 100) / 100);

    let updatedList = settleOrderBill(order.id, {
      items,
      subtotal: bill.subtotal,
      discount: bill.discountAmount,
      discountType,
      discountValue: Number(discountValue) || 0,
      taxEnabled,
      taxRate,
      taxAmount: bill.taxAmount,
      serviceChargeEnabled,
      serviceChargeRate,
      serviceChargeAmount: bill.serviceChargeAmount,
      deliveryFee: Number(deliveryFee) || 0,
      extraCharges: bill.extraCharges,
      extraChargesTotal: bill.extraChargesTotal,
      total: bill.grandTotal,
      paymentMethod,
      paymentStatus: finalPayStatus,
      amountPaid: paidAmountNum,
      changeDue: finalChange,
      invoiceNumber: invoiceNo,
      billingNotes: billingNotes.trim(),
    });

    if (alsoCompleteOrder) {
      updatedList = updateOrderStatus(order.id, isPhysical ? 'done' : 'completed', {
        paymentStatus: finalPayStatus,
      });
    }

    appendAuditLog({
      actor: currentStaff?.name || 'Staff',
      role: currentStaff?.role || 'Staff',
      category: 'orders',
      action: finalPayStatus === 'paid' ? `Settled Bill ${invoiceNo}` : `Updated Bill ${invoiceNo}`,
      detail: `Order ${order.id} • Total ${currency}${bill.grandTotal.toFixed(2)} • ${paymentMethod} (${finalPayStatus.toUpperCase()})`,
    });

    setPaymentStatus(finalPayStatus);
    if (finalPayStatus === 'paid' && amountPaid === '') {
      setAmountPaid(String(bill.grandTotal.toFixed(2)));
    }
    setSavedNotice(finalPayStatus === 'paid' ? 'Bill marked PAID & synced!' : 'Bill draft saved!');
    if (onBillSaved) onBillSaved(updatedList);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-[#120F0D] border border-white/15 rounded-3xl max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/35 text-amber-400 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-lg text-white">Complete Billing & Invoice Register</h3>
                <span className="px-2 py-0.5 rounded-md bg-white/10 font-mono text-[11px] font-bold text-amber-300">
                  {invoiceNo}
                </span>
              </div>
              <p className="text-xs text-white/50">
                Order #{order.id} • {order.customerName} •{' '}
                {order.type === 'dine_in'
                  ? `Table ${order.tableNumber || '?'}`
                  : order.type === 'counter_pos'
                  ? 'Counter Takeaway'
                  : order.type === 'online_delivery'
                  ? 'Online Delivery'
                  : 'Online Pickup'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two-Column Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 sm:p-6">
          {/* LEFT: Interactive Billing Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* Items Table + Quick Add Extra */}
            <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-white/60">Bill Line Items</span>
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={dishSearch}
                    onChange={(e) => setDishSearch(e.target.value)}
                    placeholder="Add extra item to bill..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-black/70 border border-white/15 text-xs text-white focus:border-[#FF5500] focus:outline-none"
                  />
                  {quickDishes.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-[#1A1512] border border-white/15 rounded-xl shadow-2xl z-20 overflow-hidden">
                      {quickDishes.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => handleAddQuickDish(d)}
                          className="w-full px-3 py-2 text-left text-xs hover:bg-[#FF5500]/20 flex items-center justify-between text-white cursor-pointer"
                        >
                          <span className="truncate">{d.name}</span>
                          <span className="font-mono text-[#FFA000] font-bold ml-2">{currency}{d.price}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {items.map((it, idx) => (
                  <div
                    key={`${it.id || it.name}-${idx}`}
                    className="flex items-center justify-between gap-2 bg-white/[0.03] px-3 py-2 rounded-xl border border-white/5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-white truncate block">{it.name}</span>
                      <span className="text-[10px] text-white/45 font-mono">
                        {currency}{Number(it.price || 0).toFixed(2)} each
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleQtyDelta(idx, -1)}
                        className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-mono font-bold text-[#FFA000]">{it.qty}</span>
                      <button
                        type="button"
                        onClick={() => handleQtyDelta(idx, 1)}
                        className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-mono font-bold text-white w-16 text-right">
                      {currency}{(Number(it.price || 0) * Number(it.qty || 1)).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tax, Service Charge, Delivery, Discount & Custom Extra Charges */}
            <OrderBillBuilder
              bill={bill}
              orderType={order.type}
              discountType={discountType}
              setDiscountType={setDiscountType}
              discountValue={discountValue}
              setDiscountValue={setDiscountValue}
              taxEnabled={taxEnabled}
              setTaxEnabled={setTaxEnabled}
              taxRate={taxRate}
              setTaxRate={setTaxRate}
              serviceChargeEnabled={serviceChargeEnabled}
              setServiceChargeEnabled={setServiceChargeEnabled}
              serviceChargeRate={serviceChargeRate}
              setServiceChargeRate={setServiceChargeRate}
              deliveryFee={deliveryFee}
              setDeliveryFee={setDeliveryFee}
              extraCharges={extraCharges}
              setExtraCharges={setExtraCharges}
              chargeTemplates={settings?.chargeTemplates || DEFAULT_CHARGE_TEMPLATES}
              currency={currency}
              isOwner={isOwner}
              maxDiscountPct={maxDiscountPct}
            />

            {/* Payment Method, Status & Change Tendered */}
            <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-white/50 block mb-1.5">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white focus:border-[#FF5500] focus:outline-none"
                  >
                    {PAYMENT_METHOD_OPTIONS.map((m) => (
                      <option key={m} value={m} className="bg-[#120F0D]">
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-white/50 block mb-1.5">Payment Status</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {PAYMENT_STATUS_OPTIONS.map((ps) => (
                      <button
                        key={ps.id}
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          setPaymentStatus(ps.id);
                          if (ps.id === 'paid' && !amountPaid) {
                            setAmountPaid(String(bill.grandTotal.toFixed(2)));
                          }
                        }}
                        className={`py-2 px-1 rounded-xl text-[11px] font-bold border cursor-pointer transition ${
                          paymentStatus === ps.id
                            ? ps.id === 'paid'
                              ? 'bg-emerald-500 border-emerald-400 text-black'
                              : ps.id === 'partial'
                              ? 'bg-amber-500 border-amber-400 text-black'
                              : ps.id === 'refunded'
                              ? 'bg-red-500 border-red-400 text-white'
                              : 'bg-white text-black border-white'
                            : 'bg-black/40 border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        {ps.label.replace(' ✓', '')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tendered Cash & Change Calculator */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/5 items-center">
                <div>
                  <label className="text-[10px] uppercase font-bold text-white/50 block mb-1">
                    Amount Paid / Tendered
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    placeholder={bill.grandTotal.toFixed(2)}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-mono font-bold text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-3 sm:pt-4">
                  <button
                    type="button"
                    onClick={() => setAmountPaid(String(bill.grandTotal.toFixed(2)))}
                    className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white cursor-pointer"
                  >
                    Exact ({currency}{bill.grandTotal.toFixed(0)})
                  </button>
                  {[50, 100, 500].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAmountPaid(String(v))}
                      className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] font-mono text-white/80 cursor-pointer"
                    >
                      {currency}{v}
                    </button>
                  ))}
                </div>
                <div className="text-right space-y-0.5 pt-2 sm:pt-3">
                  <div className="text-[11px] text-white/50">
                    Balance Due:{' '}
                    <span className="font-mono font-bold text-amber-300">{currency}{bill.balanceDue.toFixed(2)}</span>
                  </div>
                  <div className="text-[11px] text-white/50">
                    Change Return:{' '}
                    <span className="font-mono font-bold text-emerald-400">{currency}{bill.changeDue.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-white/5">
                <label className="flex items-center gap-2 text-xs text-white/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={markOrderCompleteOnPay}
                    onChange={(e) => setMarkOrderCompleteOnPay(e.target.checked)}
                    className="rounded accent-emerald-500"
                  />
                  <span>Also mark order <strong>{isPhysical ? 'Done ✓' : 'Delivered ✓'}</strong> on Settle</span>
                </label>
                {savedNotice && (
                  <span className={`text-xs font-bold ${exceedsStaffCap ? 'text-red-400' : 'text-emerald-400'}`}>
                    {savedNotice}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => persistBill(null, false)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Bill Draft
                </button>
                <button
                  type="button"
                  onClick={() => persistBill('paid', markOrderCompleteOnPay)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Settle & Mark Paid ({currency}{bill.grandTotal.toFixed(2)})</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Live Printable Thermal Invoice Preview */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="bg-white text-stone-900 rounded-3xl p-6 font-mono text-xs shadow-2xl space-y-3 border border-stone-200">
              <div className="text-center space-y-1 pb-3 border-b border-dashed border-stone-300">
                {websiteCMS?.navbar?.logoUrl && (
                  <img
                    src={websiteCMS.navbar.logoUrl}
                    alt="Logo"
                    className="w-10 h-10 rounded-xl object-cover mx-auto mb-1 border border-stone-200"
                  />
                )}
                <h4 className="font-serif font-black text-lg tracking-wider uppercase">
                  {websiteCMS.brandName || 'FLAVORO RESTAURANT'}
                </h4>
                <p className="text-[10px] text-stone-500">{websiteCMS.tagline || 'Artisan Live-Fire Kitchen'}</p>
                <p className="text-[10px] text-stone-500">Tel: {websiteCMS.phone || '+92 61 4567890'}</p>
                <div className="pt-1 flex items-center justify-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-stone-900 text-white text-[10px] font-bold">
                    {invoiceNo}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                      paymentStatus === 'paid'
                        ? 'bg-emerald-600 text-white'
                        : paymentStatus === 'partial'
                        ? 'bg-amber-500 text-black'
                        : 'bg-stone-200 text-stone-800'
                    }`}
                  >
                    {paymentStatus.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="py-1 border-b border-dashed border-stone-300 space-y-0.5 text-[11px]">
                <p><strong>Order:</strong> {order.id} ({order.type.replace('_', ' ').toUpperCase()})</p>
                <p><strong>Customer:</strong> {order.customerName}</p>
                {order.tableNumber && <p><strong>Table:</strong> Table #{order.tableNumber}</p>}
                {order.serverName && <p><strong>Server:</strong> {order.serverName}</p>}
                <p><strong>Date:</strong> {new Date(order.placedAt || Date.now()).toLocaleString()}</p>
              </div>

              <div className="py-2 border-b border-dashed border-stone-300 space-y-1.5">
                {items.map((it, i) => (
                  <div key={i} className="flex justify-between text-[11px]">
                    <span>{it.qty}x {it.name}</span>
                    <span>{currency}{(Number(it.price || 0) * Number(it.qty || 1)).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-[11px] pb-2 border-b border-dashed border-stone-300">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{currency}{bill.subtotal.toFixed(2)}</span>
                </div>
                {bill.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Discount:</span>
                    <span>-{currency}{bill.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                {taxEnabled && (
                  <div className="flex justify-between">
                    <span>GST Tax ({taxRate}%):</span>
                    <span>+{currency}{bill.taxAmount.toFixed(2)}</span>
                  </div>
                )}
                {serviceChargeEnabled && (
                  <div className="flex justify-between">
                    <span>Service Charge ({serviceChargeRate}%):</span>
                    <span>+{currency}{bill.serviceChargeAmount.toFixed(2)}</span>
                  </div>
                )}
                {Number(deliveryFee) > 0 && (
                  <div className="flex justify-between">
                    <span>Delivery Fee:</span>
                    <span>+{currency}{Number(deliveryFee).toFixed(2)}</span>
                  </div>
                )}
                {(bill.extraCharges || []).map((chg) => (
                  <div key={chg.id} className="flex justify-between">
                    <span>
                      {chg.label}{chg.type === 'pct' ? ` (${chg.value}%)` : ''}:
                    </span>
                    <span>+{currency}{chg.amount.toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-black pt-1.5 border-t border-stone-300">
                  <span>GRAND TOTAL:</span>
                  <span>{currency}{bill.grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-[11px] space-y-0.5 text-stone-700">
                <div className="flex justify-between">
                  <span>Method:</span>
                  <span className="font-bold">{paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span>Paid Amount:</span>
                  <span className="font-bold">{currency}{bill.amountPaid.toFixed(2)}</span>
                </div>
                {bill.changeDue > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Change Return:</span>
                    <span>{currency}{bill.changeDue.toFixed(2)}</span>
                  </div>
                )}
                {bill.balanceDue > 0 && (
                  <div className="flex justify-between text-amber-700 font-bold">
                    <span>Balance Due:</span>
                    <span>{currency}{bill.balanceDue.toFixed(2)}</span>
                  </div>
                )}
              </div>

              <p className="text-center text-[10px] text-stone-400 pt-2">
                {websiteCMS?.rmsPortal?.receiptFooterNote || `Thank you for dining with ${websiteCMS.brandName || 'Flavoro'}!`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playChime();
                window.print();
              }}
              className="w-full py-3 rounded-2xl bg-white hover:bg-stone-100 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <Printer className="w-4 h-4" />
              <span>Print Thermal Invoice</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
