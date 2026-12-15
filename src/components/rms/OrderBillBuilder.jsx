import React, { useState } from 'react';
import { Plus, Trash2, Receipt, Percent, Tag } from 'lucide-react';
import { DEFAULT_CHARGE_TEMPLATES } from '../../services/restaurantStore';
import { sound } from '../../utils/audio';

export default function OrderBillBuilder({
  bill,
  orderType = 'online_delivery',
  discountType,
  setDiscountType,
  discountValue,
  setDiscountValue,
  taxEnabled,
  setTaxEnabled,
  taxRate,
  setTaxRate,
  serviceChargeEnabled,
  setServiceChargeEnabled,
  serviceChargeRate,
  setServiceChargeRate,
  deliveryFee,
  setDeliveryFee,
  extraCharges = [],
  setExtraCharges,
  chargeTemplates = DEFAULT_CHARGE_TEMPLATES,
  currency = '$',
  isOwner = true,
  maxDiscountPct = 10,
  compact = false,
}) {
  const [newLabel, setNewLabel] = useState('');
  const [newType, setNewType] = useState('fixed');
  const [newValue, setNewValue] = useState('');

  const isPhysical = orderType === 'dine_in' || orderType === 'counter_pos';

  const handleAddTemplate = (tpl) => {
    sound.playPop();
    const exists = extraCharges.some((c) => c.label.toLowerCase() === tpl.label.toLowerCase());
    if (exists) return;
    setExtraCharges([
      ...extraCharges,
      {
        id: `${tpl.id}-${Date.now().toString(36).slice(-4)}`,
        label: tpl.label,
        type: tpl.type === 'pct' ? 'pct' : 'fixed',
        value: Number(tpl.value || 0),
      },
    ]);
  };

  const handleAddCustomCharge = () => {
    const lbl = newLabel.trim();
    const val = Number(newValue);
    if (!lbl || Number.isNaN(val) || val < 0) return;
    sound.playAdd();
    setExtraCharges([
      ...extraCharges,
      {
        id: `chg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        label: lbl,
        type: newType,
        value: val,
      },
    ]);
    setNewLabel('');
    setNewValue('');
  };

  const handleUpdateCharge = (id, field, val) => {
    setExtraCharges(
      extraCharges.map((c) =>
        c.id === id ? { ...c, [field]: field === 'value' ? Math.max(0, Number(val) || 0) : val } : c
      )
    );
  };

  const handleRemoveCharge = (id) => {
    sound.playPop();
    setExtraCharges(extraCharges.filter((c) => c.id !== id));
  };

  return (
    <div className={`bg-black/40 border border-white/10 rounded-2xl ${compact ? 'p-3.5' : 'p-4'} space-y-3`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
          <Receipt className="w-3.5 h-3.5" />
          <span>Bill, GST Tax & Custom Charges</span>
        </span>
        <span className="font-mono font-black text-sm text-[#FFA000]">
          Grand Total: {currency}{bill.grandTotal.toFixed(2)}
        </span>
      </div>

      {/* Discount, GST Tax & Service/Delivery Core Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* Discount */}
        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-white/65">
            <span>Discount</span>
            <div className="flex rounded-lg overflow-hidden border border-white/15">
              <button
                type="button"
                onClick={() => setDiscountType('fixed')}
                className={`px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                  discountType === 'fixed' ? 'bg-[#FF5500] text-white' : 'bg-black/40 text-white/50'
                }`}
              >
                {currency}
              </button>
              <button
                type="button"
                onClick={() => setDiscountType('pct')}
                className={`px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                  discountType === 'pct' ? 'bg-[#FF5500] text-white' : 'bg-black/40 text-white/50'
                }`}
              >
                %
              </button>
            </div>
          </div>
          <input
            type="number"
            min={0}
            step="0.5"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white focus:outline-none"
          />
          {!isOwner && (
            <p className="text-[10px] text-white/40">Staff cap: {maxDiscountPct}% max</p>
          )}
        </div>

        {/* GST Tax */}
        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-white/65">
            <span>GST / Sales Tax</span>
            <button
              type="button"
              onClick={() => setTaxEnabled(!taxEnabled)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${
                taxEnabled ? 'bg-emerald-500 text-black' : 'bg-white/10 text-white/50'
              }`}
            >
              {taxEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={0}
              max={50}
              step="0.5"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white focus:outline-none"
            />
            <span className="text-xs text-white/50">%</span>
          </div>
          <p className="text-[10px] font-mono text-white/50">+{currency}{bill.taxAmount.toFixed(2)}</p>
        </div>

        {/* Service Charge or Delivery Fee */}
        {isPhysical ? (
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-white/65">
              <span>Service Charge</span>
              <button
                type="button"
                onClick={() => setServiceChargeEnabled(!serviceChargeEnabled)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${
                  serviceChargeEnabled ? 'bg-emerald-500 text-black' : 'bg-white/10 text-white/50'
                }`}
              >
                {serviceChargeEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                max={30}
                step="0.5"
                value={serviceChargeRate}
                onChange={(e) => setServiceChargeRate(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white focus:outline-none"
              />
              <span className="text-xs text-white/50">%</span>
            </div>
            <p className="text-[10px] font-mono text-white/50">+{currency}{bill.serviceChargeAmount.toFixed(2)}</p>
          </div>
        ) : (
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
            <span className="text-[11px] text-white/65 block">Delivery Fee ({currency})</span>
            <input
              type="number"
              min={0}
              step="0.5"
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white focus:outline-none"
            />
            <p className="text-[10px] font-mono text-white/50">Rider / Shipping</p>
          </div>
        )}
      </div>

      {/* Custom Additional Charges Section */}
      <div className="pt-2 border-t border-white/10 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase text-white/60 flex items-center gap-1">
            <Tag className="w-3 h-3 text-[#FFA000]" />
            <span>Additional Taxes & Custom Charges ({extraCharges.length})</span>
          </span>
        </div>

        {/* One-Click Saved Charge Presets */}
        <div className="flex flex-wrap gap-1.5">
          {(chargeTemplates || DEFAULT_CHARGE_TEMPLATES).map((tpl) => {
            const added = extraCharges.some((c) => c.label.toLowerCase() === tpl.label.toLowerCase());
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleAddTemplate(tpl)}
                disabled={added}
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                  added
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 cursor-default'
                    : 'bg-white/5 hover:bg-[#FF5500]/20 border-white/15 text-white/80 hover:border-[#FF5500]/45'
                }`}
              >
                {added ? '✓ ' : '+ '}
                {tpl.label} ({tpl.type === 'pct' ? `${tpl.value}%` : `${currency}${tpl.value}`})
              </button>
            );
          })}
        </div>

        {/* Active Custom Charges List */}
        {bill.extraCharges && bill.extraCharges.length > 0 && (
          <div className="space-y-1.5">
            {bill.extraCharges.map((chg) => (
              <div
                key={chg.id}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-white/[0.03] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs"
              >
                <input
                  type="text"
                  value={chg.label}
                  onChange={(e) => handleUpdateCharge(chg.id, 'label', e.target.value)}
                  className="flex-1 min-w-[120px] bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                />
                <div className="flex items-center gap-1">
                  <select
                    value={chg.type}
                    onChange={(e) => handleUpdateCharge(chg.id, 'type', e.target.value)}
                    className="bg-black/60 border border-white/10 rounded-lg px-1.5 py-1 text-[11px] text-amber-300"
                  >
                    <option value="fixed" className="bg-[#120F0D]">{currency}</option>
                    <option value="pct" className="bg-[#120F0D]">%</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={chg.value}
                    onChange={(e) => handleUpdateCharge(chg.id, 'value', e.target.value)}
                    className="w-16 bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs font-mono text-white"
                  />
                </div>
                <span className="font-mono font-bold text-emerald-300 w-16 text-right">
                  +{currency}{chg.amount.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveCharge(chg.id)}
                  className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                  title="Remove Charge"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Custom Charge Input Row */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Custom charge name (e.g. Packaging, Municipal Tax, Corkage)..."
            className="flex-1 min-w-[160px] bg-black/60 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white focus:border-[#FF5500] focus:outline-none"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-amber-300"
          >
            <option value="fixed" className="bg-[#120F0D]">Fixed ({currency})</option>
            <option value="pct" className="bg-[#120F0D]">Percent (%)</option>
          </select>
          <input
            type="number"
            min={0}
            step="0.5"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            placeholder="Amount"
            className="w-24 bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white focus:border-[#FF5500] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddCustomCharge}
            className="px-3.5 py-1.5 rounded-xl bg-[#FF5500] hover:bg-[#FFA000] text-white hover:text-black font-bold text-xs flex items-center gap-1 cursor-pointer shrink-0 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Charge
          </button>
        </div>
      </div>

      {/* Live Breakdown Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-[11px] text-white/65 font-mono">
        <div className="flex flex-wrap items-center gap-3">
          <span>Sub: <strong className="text-white">{currency}{bill.subtotal.toFixed(2)}</strong></span>
          {bill.discountAmount > 0 && (
            <span className="text-emerald-400">Disc: -{currency}{bill.discountAmount.toFixed(2)}</span>
          )}
          {bill.taxAmount > 0 && (
            <span>GST ({taxRate}%): +{currency}{bill.taxAmount.toFixed(2)}</span>
          )}
          {bill.serviceChargeAmount > 0 && (
            <span>Svc ({serviceChargeRate}%): +{currency}{bill.serviceChargeAmount.toFixed(2)}</span>
          )}
          {Number(deliveryFee) > 0 && (
            <span>Del: +{currency}{Number(deliveryFee).toFixed(2)}</span>
          )}
          {bill.extraChargesTotal > 0 && (
            <span className="text-amber-300">Charges: +{currency}{bill.extraChargesTotal.toFixed(2)}</span>
          )}
        </div>
        <span className="text-xs font-black text-[#FFA000]">Total: {currency}{bill.grandTotal.toFixed(2)}</span>
      </div>
    </div>
  );
}
