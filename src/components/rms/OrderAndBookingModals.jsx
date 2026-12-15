import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Trash2, Search, Check } from 'lucide-react';
import { MENU_ITEMS } from '../flavoro/FullMenuCatalog';
import {
  STAFF_PROFILES,
  ONLINE_ORDER_STAGES,
  PHYSICAL_ORDER_STAGES,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  isPhysicalOrderType,
  normalizePhysicalStage,
  normalizeOrderStage,
  inferPaymentStatus,
  calculateOrderBill,
  getOwnerSettings,
  DEFAULT_CHARGE_TEMPLATES,
} from '../../services/restaurantStore';
import OrderBillBuilder from './OrderBillBuilder';
import { sound } from '../../utils/audio';

export function OrderEditorModal({
  isOpen,
  onClose,
  initialMode = 'online_delivery', // 'online_delivery' | 'online_pickup' | 'dine_in' | 'counter_pos'
  editingOrder = null,
  tablesCatalog = [],
  customDishes = [],
  currentStaff,
  onSaveOrder,
}) {
  const ownerCfg = getOwnerSettings();
  const currency = ownerCfg?.currencySymbol || '$';
  const isOwnerUser =
    currentStaff?.roleKey === 'owner' ||
    currentStaff?.role === 'Owner' ||
    currentStaff?.role === 'Owner & Founder';

  const [orderType, setOrderType] = useState(initialMode);
  const [orderStatus, setOrderStatus] = useState('pending');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [tableNumber, setTableNumber] = useState(1);
  const [serverName, setServerName] = useState('Marco Vieri');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('unpaid');
  const [discountType, setDiscountType] = useState('fixed');
  const [discountValue, setDiscountValue] = useState(0);
  const [taxEnabled, setTaxEnabled] = useState(Boolean(ownerCfg?.autoApplyGst));
  const [taxRate, setTaxRate] = useState(Number(ownerCfg?.taxRate ?? 16));
  const [serviceChargeEnabled, setServiceChargeEnabled] = useState(false);
  const [serviceChargeRate, setServiceChargeRate] = useState(Number(ownerCfg?.serviceChargeRate ?? 0));
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [extraCharges, setExtraCharges] = useState([]);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([]);
  const [dishSearch, setDishSearch] = useState('');
  const [manualTotal, setManualTotal] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const cfg = getOwnerSettings();
    if (editingOrder) {
      const tp = editingOrder.type || 'online_delivery';
      setOrderType(tp);
      setOrderStatus(
        isPhysicalOrderType(tp) ? normalizePhysicalStage(editingOrder.status) : normalizeOrderStage(editingOrder.status)
      );
      setCustomerName(editingOrder.customerName || '');
      setPhone(editingOrder.phone || '');
      setAddress(editingOrder.address || '');
      setTableNumber(editingOrder.tableNumber || (tablesCatalog[0]?.id ?? 1));
      setServerName(editingOrder.serverName || currentStaff?.name || 'Marco Vieri');
      setPaymentMethod(editingOrder.paymentMethod || 'Cash');
      setPaymentStatus(inferPaymentStatus(editingOrder));
      setDiscountType(editingOrder.discountType || 'fixed');
      setDiscountValue(Number(editingOrder.discountValue ?? editingOrder.discount ?? 0) || 0);
      setTaxEnabled(Boolean(editingOrder.taxEnabled));
      setTaxRate(Number(editingOrder.taxRate ?? cfg?.taxRate ?? 16) || 0);
      const scRate = Number(editingOrder.serviceChargeRate ?? cfg?.serviceChargeRate ?? 0) || 0;
      setServiceChargeEnabled(Boolean(editingOrder.serviceChargeEnabled));
      setServiceChargeRate(scRate);
      setDeliveryFee(Number(editingOrder.deliveryFee ?? 0) || 0);
      setExtraCharges(Array.isArray(editingOrder.extraCharges) ? editingOrder.extraCharges.map((c) => ({ ...c })) : []);
      setNotes(editingOrder.notes || '');
      setItems(editingOrder.items ? editingOrder.items.map((it) => ({ ...it })) : []);
      setManualTotal('');
    } else {
      setOrderType(initialMode);
      setOrderStatus(isPhysicalOrderType(initialMode) ? 'ordered' : 'pending');
      setCustomerName('');
      setPhone('');
      setAddress('');
      setTableNumber(tablesCatalog[0]?.id ?? 1);
      setServerName(currentStaff?.name || 'Marco Vieri');
      setPaymentMethod(initialMode.startsWith('online') ? 'Cash on Delivery (COD)' : 'Cash');
      setPaymentStatus('unpaid');
      setDiscountType('fixed');
      setDiscountValue(0);
      setTaxEnabled(Boolean(cfg?.autoApplyGst));
      setTaxRate(Number(cfg?.taxRate ?? 16) || 0);
      const scRate = Number(cfg?.serviceChargeRate ?? 0) || 0;
      setServiceChargeEnabled(initialMode === 'dine_in' && scRate > 0);
      setServiceChargeRate(scRate);
      setDeliveryFee(initialMode === 'online_delivery' ? Number(cfg?.deliveryFee || 0) : 0);
      const defaults = (cfg?.chargeTemplates || [])
        .filter((t) => t.enabledByDefault && (t.appliesTo === 'all' || t.appliesTo === initialMode))
        .map((t) => ({ id: t.id, label: t.label, type: t.type, value: Number(t.value || 0) }));
      setExtraCharges(defaults);
      setNotes('');
      setItems([]);
      setManualTotal('');
    }
    setDishSearch('');
  }, [isOpen, editingOrder, initialMode, tablesCatalog, currentStaff]);

  if (!isOpen) return null;

  const allDishes = [...(customDishes || []), ...(MENU_ITEMS || [])];
  const filteredDishes = dishSearch.trim()
    ? allDishes.filter((d) => d.name.toLowerCase().includes(dishSearch.toLowerCase()))
    : allDishes.slice(0, 18);

  const bill = calculateOrderBill(
    editingOrder || { type: orderType },
    {
      type: orderType,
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
      manualTotal,
    },
    ownerCfg
  );
  const finalTotal = bill.grandTotal;
  const isPhysical = isPhysicalOrderType(orderType);
  const stageList = isPhysical ? PHYSICAL_ORDER_STAGES : ONLINE_ORDER_STAGES;

  const handleAddItem = (dish) => {
    sound.playPop();
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === dish.id);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { id: dish.id, name: dish.name, price: Number(dish.price || 10), qty: 1 }];
    });
  };

  const handleQty = (idx, delta) => {
    sound.playPop();
    setItems((prev) =>
      prev
        .map((it, k) => (k === idx ? { ...it, qty: it.qty + delta } : it))
        .filter((it) => it.qty > 0)
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.length === 0 && orderStatus !== 'not_ordered') return;
    sound.playChime();
    const isDineIn = orderType === 'dine_in';
    const isOnline = orderType.startsWith('online');
    onSaveOrder({
      ...(editingOrder || {}),
      customerName:
        customerName.trim() ||
        (isDineIn ? `Table ${tableNumber} Guest` : isOnline ? 'Phone / WhatsApp Guest' : 'Walk-In Guest'),
      phone: phone.trim(),
      address: isOnline ? address.trim() || 'Multan City Delivery' : '',
      type: orderType,
      status: orderStatus,
      tableNumber: isDineIn ? Number(tableNumber) : null,
      serverName: !isOnline ? serverName : '',
      paymentMethod,
      paymentStatus,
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
      notes: notes.trim(),
      items,
      total: finalTotal,
      amountPaid: paymentStatus === 'paid' ? finalTotal : Number(editingOrder?.amountPaid || 0),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <form
        onSubmit={handleSubmit}
        className="bg-[#120F0D] border border-white/15 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col justify-between overflow-hidden shadow-2xl"
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-xl text-white">
              {editingOrder ? `Edit Order ${editingOrder.id}` : 'Place / Add New Order'}
            </h3>
            <p className="text-xs text-white/50">
              {editingOrder
                ? 'Modify customer info, dishes, quantities, table, or price if a mistake happened.'
                : 'Add a phone/WhatsApp delivery order, dine-in table order, or counter takeaway order.'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Channel Switcher */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'online_delivery', label: '🛵 Online Delivery' },
              { id: 'online_pickup', label: '🚗 Online Pickup' },
              { id: 'dine_in', label: '🍽️ Dine-In Table' },
              { id: 'counter_pos', label: '🛍️ Counter Takeaway' },
            ].map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  sound.playPop();
                  setOrderType(ch.id);
                  setOrderStatus(isPhysicalOrderType(ch.id) ? 'ordered' : 'pending');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                  orderType === ch.id
                    ? 'bg-[#FF5500] border-[#FF5500] text-white shadow'
                    : 'bg-black/40 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>

          {/* Customer / Table Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Customer Name</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Ahmed Raza"
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF5500]"
              />
            </div>

            <div>
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 0000000"
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF5500]"
              />
            </div>

            {orderType.startsWith('online') ? (
              <div>
                <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Delivery Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House #, Street, Area..."
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF5500]"
                />
              </div>
            ) : orderType === 'dine_in' ? (
              <div>
                <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Table Number</label>
                <select
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {tablesCatalog.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#120F0D] text-white">
                      {t.name} ({t.seats} Seats)
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Waiter / Cashier</label>
                <select
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {STAFF_PROFILES.map((s) => (
                    <option key={s.id} value={s.name} className="bg-[#120F0D] text-white">
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Order Status</label>
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-[#FFA000]"
              >
                {stageList.map((st) => (
                  <option key={st.id} value={st.id} className="bg-[#120F0D] text-white">
                    {st.label}
                  </option>
                ))}
                <option value="cancelled" className="bg-[#120F0D] text-red-400">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              >
                {!PAYMENT_METHOD_OPTIONS.includes(paymentMethod) && paymentMethod && (
                  <option value={paymentMethod} className="bg-[#120F0D]">{paymentMethod}</option>
                )}
                {PAYMENT_METHOD_OPTIONS.map((pm) => (
                  <option key={pm} value={pm} className="bg-[#120F0D]">{pm}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-emerald-300"
              >
                {PAYMENT_STATUS_OPTIONS.map((ps) => (
                  <option key={ps.id} value={ps.id} className="bg-[#120F0D] text-white">
                    {ps.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Verbal Kitchen / Rider Note</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Less spicy, extra raita, call when at gate..."
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* Menu Dish Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-white/50 uppercase font-bold">Add Dishes to Order:</span>
              <div className="relative w-52">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={dishSearch}
                  onChange={(e) => setDishSearch(e.target.value)}
                  placeholder="Search menu..."
                  className="w-full bg-black/60 border border-white/15 rounded-lg pl-8 pr-2 py-1 text-xs text-white"
                />
              </div>
            </div>
            <div className="max-h-40 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2 pr-1">
              {filteredDishes.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => handleAddItem(dish)}
                  className="p-2.5 bg-black/40 hover:bg-[#FF5500]/20 border border-white/10 hover:border-[#FF5500]/50 rounded-xl text-left flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="text-xs font-bold text-white line-clamp-1">{dish.name}</span>
                  <span className="text-xs font-mono font-bold text-[#FFA000] shrink-0">${dish.price}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Order Items */}
          <div className="bg-black/40 border border-white/10 rounded-2xl p-3 space-y-2">
            <span className="text-[10px] text-white/50 uppercase font-bold block">Selected Order Items ({items.length})</span>
            {items.length === 0 ? (
              <p className="text-xs text-white/40 py-2">Tap dishes above to add them to this order.</p>
            ) : (
              items.map((it, idx) => (
                <div key={`${it.id}-${idx}`} className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-none">
                  <span className="font-semibold text-white">{it.name}</span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => handleQty(idx, -1)} className="w-6 h-6 rounded-lg bg-white/10 text-white font-bold cursor-pointer">-</button>
                    <span className="font-mono font-bold text-[#FFA000] w-5 text-center">{it.qty}</span>
                    <button type="button" onClick={() => handleQty(idx, 1)} className="w-6 h-6 rounded-lg bg-white/10 text-white font-bold cursor-pointer">+</button>
                    <span className="font-mono text-white/80 w-14 text-right">${(Number(it.price) * Number(it.qty)).toFixed(2)}</span>
                    <button type="button" onClick={() => handleQty(idx, -it.qty)} className="p-1 text-red-400 hover:text-red-300 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Complete Bill, GST, Service & Custom Extra Charges System */}
          <OrderBillBuilder
            bill={bill}
            orderType={orderType}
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
            chargeTemplates={ownerCfg?.chargeTemplates || DEFAULT_CHARGE_TEMPLATES}
            currency={currency}
            isOwner={isOwnerUser}
            maxDiscountPct={Number(ownerCfg?.maxStaffDiscountPct ?? 10)}
            compact
          />
        </div>

        <div className="p-5 bg-black/50 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/60">Final Order Bill ({currency}):</span>
            <input
              type="number"
              step="0.01"
              value={manualTotal !== '' ? manualTotal : finalTotal.toFixed(2)}
              onChange={(e) => setManualTotal(e.target.value)}
              className="w-28 bg-black/60 border border-white/20 rounded-xl px-3 py-1.5 text-sm font-mono font-black text-[#FFA000]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button type="button" onClick={onClose} className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold uppercase cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              disabled={items.length === 0 && orderStatus !== 'not_ordered'}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white text-xs font-bold uppercase disabled:opacity-40 cursor-pointer shadow-lg"
            >
              {editingOrder ? 'Save Changes ✓' : 'Place Order ✓'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function BookingEditorModal({
  isOpen,
  onClose,
  editingBooking = null,
  tablesCatalog = [],
  existingReservations = [],
  onSaveBooking,
}) {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('8:00 PM');
  const [duration, setDuration] = useState('1.5 Hrs');
  const [partySize, setPartySize] = useState(4);
  const [tableNumber, setTableNumber] = useState(1);
  const [occasion, setOccasion] = useState('Family Dinner');
  const [advanceDeposit, setAdvanceDeposit] = useState('0');
  const [status, setStatus] = useState('confirmed');
  const [specialRequest, setSpecialRequest] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingBooking) {
      setGuestName(editingBooking.guestName || '');
      setPhone(editingBooking.phone || '');
      setDate(editingBooking.date || new Date().toISOString().split('T')[0]);
      setTime(editingBooking.time || '8:00 PM');
      setDuration(editingBooking.duration || '1.5 Hrs');
      setPartySize(editingBooking.partySize || 2);
      setTableNumber(editingBooking.tableNumber || (tablesCatalog[0]?.id ?? 1));
      setOccasion(editingBooking.occasion || 'Family Dinner');
      setAdvanceDeposit(String(editingBooking.advanceDeposit ?? 0));
      setStatus(editingBooking.status || 'confirmed');
      setSpecialRequest(editingBooking.specialRequest || '');
    } else {
      setGuestName('');
      setPhone('');
      setDate(new Date().toISOString().split('T')[0]);
      setTime('8:00 PM');
      setDuration('1.5 Hrs');
      setPartySize(4);
      setTableNumber(tablesCatalog[0]?.id ?? 1);
      setOccasion('Family Dinner');
      setAdvanceDeposit('0');
      setStatus('confirmed');
      setSpecialRequest('');
    }
  }, [isOpen, editingBooking, tablesCatalog]);

  if (!isOpen) return null;

  const selectedTableObj = tablesCatalog.find((t) => Number(t.id) === Number(tableNumber));
  const conflictingBooking = existingReservations.find(
    (r) =>
      r.id !== editingBooking?.id &&
      Number(r.tableNumber) === Number(tableNumber) &&
      r.date === date &&
      r.time === time &&
      r.status !== 'cancelled' &&
      r.status !== 'completed'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    sound.playChime();
    onSaveBooking({
      ...(editingBooking || {}),
      guestName: guestName.trim(),
      phone: phone.trim(),
      date,
      time,
      duration,
      partySize: Number(partySize) || 2,
      tableNumber: Number(tableNumber),
      zone: selectedTableObj?.zone || 'Main Dining Hall',
      occasion,
      advanceDeposit: Number(advanceDeposit) || 0,
      status,
      specialRequest: specialRequest.trim() || `${occasion} • Reception Booking`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <form onSubmit={handleSubmit} className="bg-[#120F0D] border border-white/15 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="font-serif font-bold text-xl text-white">
            {editingBooking ? `Edit Booking ${editingBooking.id}` : 'Add New Table Booking'}
          </h3>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/5 text-white/60 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Guest Name *</label>
            <input type="text" required value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="e.g. Tariq Mahmood" className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
          </div>
          <div>
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Phone Number</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+92 300 1234567" className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white font-mono" />
          </div>
          <div>
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Time Slot</label>
              <input type="text" value={time} onChange={(e) => setTime(e.target.value)} placeholder="8:00 PM" className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
            </div>
            <div>
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Duration</label>
              <select value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white">
                <option value="1 Hr">1 Hr</option>
                <option value="1.5 Hrs">1.5 Hrs</option>
                <option value="2 Hrs">2 Hrs</option>
                <option value="3 Hrs">3 Hrs</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Guests Count</label>
            <input type="number" min="1" value={partySize} onChange={(e) => setPartySize(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
          </div>
          <div>
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Assign Table</label>
            <select value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white">
              {tablesCatalog.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#120F0D] text-white">
                  {t.name} ({t.seats} Seats - {t.zone})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Occasion</label>
            <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white">
              <option value="Casual Dining">Casual Dining</option>
              <option value="Family Dinner">Family Dinner</option>
              <option value="Birthday Celebration">Birthday Celebration</option>
              <option value="Anniversary">Anniversary</option>
              <option value="Business Meeting">Business Meeting</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Advance Deposit ($)</label>
            <input type="number" min="0" value={advanceDeposit} onChange={(e) => setAdvanceDeposit(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-emerald-400 font-mono" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Booking Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white">
              <option value="confirmed">Confirmed</option>
              <option value="seated">Seated Now</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Special Requests / Notes</label>
            <input type="text" value={specialRequest} onChange={(e) => setSpecialRequest(e.target.value)} placeholder="Birthday setup, family booth, baby chair..." className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
          </div>
        </div>

        {conflictingBooking && (
          <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs">
            ⚠️ Conflict Notice: Table {tableNumber} is already booked by <strong>{conflictingBooking.guestName}</strong> at {time} on {date}.
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-white/5 text-white text-xs font-bold uppercase cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white text-xs font-bold uppercase cursor-pointer">
            {editingBooking ? 'Update Booking ✓' : 'Save Booking ✓'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function TableEditorModal({ isOpen, onClose, editingTable = null, onSaveTable, onDeleteTable }) {
  const [name, setName] = useState('');
  const [zone, setZone] = useState('Main Dining Hall');
  const [seats, setSeats] = useState(4);
  const [position, setPosition] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTable) {
      setName(editingTable.name || '');
      setZone(editingTable.zone || 'Main Dining Hall');
      setSeats(editingTable.seats || 4);
      setPosition(editingTable.position || '');
    } else {
      setName('');
      setZone('Main Dining Hall');
      setSeats(4);
      setPosition('Floor Area');
    }
  }, [isOpen, editingTable]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    sound.playChime();
    onSaveTable({ ...(editingTable || {}), name: name.trim(), zone, seats: Number(seats) || 4, position });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <form onSubmit={handleSubmit} className="bg-[#120F0D] border border-white/15 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="font-serif font-bold text-xl text-white">
            {editingTable ? `Edit ${editingTable.name}` : 'Add New Restaurant Table'}
          </h3>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/5 text-white/60 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Table Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Table 13 or VIP Family Booth" className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Seats Capacity</label>
              <input type="number" min="1" value={seats} onChange={(e) => setSeats(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
            </div>
            <div>
              <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Dining Zone</label>
              <input type="text" value={zone} onChange={(e) => setZone(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
            </div>
          </div>
          <div>
            <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Spot / Description</label>
            <input type="text" value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Near window, outdoor courtyard..." className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          {editingTable && onDeleteTable && (
            <button
              type="button"
              onClick={() => {
                onDeleteTable(editingTable.id);
                onClose();
              }}
              className="px-4 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white text-xs font-bold uppercase cursor-pointer"
            >
              Delete
            </button>
          )}
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-white/5 text-white text-xs font-bold uppercase cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#FF5500] text-white text-xs font-bold uppercase cursor-pointer">
            {editingTable ? 'Update Table' : 'Add Table'}
          </button>
        </div>
      </form>
    </div>
  );
}
