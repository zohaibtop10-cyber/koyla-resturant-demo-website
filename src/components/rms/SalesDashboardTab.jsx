import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  ShoppingBag,
  Globe,
  UtensilsCrossed,
  CheckCircle2,
  Calendar,
  TrendingUp,
  Receipt,
  Plus,
  Trash2,
  Search,
  Package,
  Printer,
  Wallet,
  Edit3,
  Check,
  X,
  Percent,
  Layers,
  Users,
} from 'lucide-react';
import {
  computeSalesAnalytics,
  deleteOrder,
  deleteReservation,
  deleteExpense,
  editExpense,
  updateCashDrawerConfig,
  getDishCosts,
  saveDishCost,
  normalizeOrderStage,
  normalizePhysicalStage,
  isPhysicalOrderType,
  PHYSICAL_ORDER_STAGES,
  ONLINE_ORDER_STAGES,
  PAYMENT_STATUS_OPTIONS,
  inferPaymentStatus,
  settleOrderBill,
} from '../../services/restaurantStore';
import { sound } from '../../utils/audio';

const ORDER_STAGE_OPTIONS = [
  { id: 'pending', label: 'Placed (New)' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'making', label: 'Making / Preparing' },
  { id: 'ready', label: 'Ready / Served' },
  { id: 'picked_up', label: 'Rider Picked Up' },
  { id: 'completed', label: 'Delivered / Paid ✓' },
  { id: 'cancelled', label: 'Cancelled' },
];

export default function SalesDashboardTab({
  orders = [],
  setOrders,
  onUpdateOrderStatus,
  onOpenAddOnlineOrder,
  onOpenAddPhysicalOrder,
  onOpenEditOrder,
  onPrintOrderReceipt,
  reservations = [],
  setReservations,
  onUpdateReservationStatus,
  onOpenAddBooking,
  onOpenEditBooking,
  expenses = [],
  setExpensesState,
  cashDrawer,
  setCashDrawerState,
  staffPayroll = [],
  onCloseRegister,
  onOpenExpenseModal,
}) {
  const [orderSearch, setOrderSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState('all'); // 'all' | 'online_delivery' | 'online_pickup' | 'dine_in' | 'counter_pos'
  const [productSearch, setProductSearch] = useState('');
  const [dishCosts, setDishCosts] = useState(() => getDishCosts());
  const [actualCashCounted, setActualCashCounted] = useState('');

  // Inline editing state for Cash Drawer (Opening Float & Payouts)
  const [editingDrawer, setEditingDrawer] = useState(false);
  const [drawerDraft, setDrawerDraft] = useState({ startingFloat: '', cashPayouts: '' });

  // Inline editing state for Expense items
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [expenseDraft, setExpenseDraft] = useState({ title: '', category: 'Supplies', amount: '', date: '' });

  const analytics = useMemo(
    () => computeSalesAnalytics(orders, reservations, expenses, dishCosts, staffPayroll),
    [orders, reservations, expenses, dishCosts, staffPayroll]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((ord) => {
      if (channelFilter !== 'all' && ord.type !== channelFilter) return false;
      if (!q) return true;
      return (
        ord.id.toLowerCase().includes(q) ||
        (ord.customerName || '').toLowerCase().includes(q) ||
        (ord.phone || '').toLowerCase().includes(q) ||
        String(ord.tableNumber || '').includes(q)
      );
    });
  }, [orders, channelFilter, orderSearch]);

  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return analytics.productsSold;
    return analytics.productsSold.filter((p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase())
    );
  }, [analytics.productsSold, productSearch]);

  const expectedCash = Number(cashDrawer.startingFloat || 0) + Number(cashDrawer.cashInSales || 0) - Number(cashDrawer.cashPayouts || 0);
  const countedNum = actualCashCounted !== '' ? Number(actualCashCounted) : expectedCash;
  const variance = countedNum - expectedCash;

  const onlineSharePct =
    analytics.grossRevenue > 0 ? Math.round((analytics.onlineRevenue / analytics.grossRevenue) * 100) : 0;
  const physicalSharePct = analytics.grossRevenue > 0 ? 100 - onlineSharePct : 0;
  const maxProductQty = analytics.productsSold.length > 0 ? analytics.productsSold[0].totalQty : 1;

  const handleUnitCostChange = (dishName, nextVal) => {
    const updated = saveDishCost(dishName, nextVal);
    setDishCosts(updated);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* =====================================================================
          TOP HEADER & DIRECT QUICK-ADD CONTROLS
      ===================================================================== */}
      <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[#FF5500]" />
            <h2 className="font-serif font-bold text-2xl text-white">Complete System Dashboard</h2>
          </div>
          <p className="text-xs text-white/50 mt-0.5">
            Full live control of all restaurant orders, sales, revenue, food cost, profit margin, bookings, expenses & cash register — add, edit, or delete anything right here.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenAddOnlineOrder && (
            <button
              type="button"
              onClick={onOpenAddOnlineOrder}
              className="px-3.5 py-2 rounded-xl bg-[#FF5500]/15 hover:bg-[#FF5500]/25 border border-[#FF5500]/40 text-[#FFA000] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Online Order</span>
            </button>
          )}
          {onOpenAddPhysicalOrder && (
            <button
              type="button"
              onClick={onOpenAddPhysicalOrder}
              className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Physical Order</span>
            </button>
          )}
          {onOpenAddBooking && (
            <button
              type="button"
              onClick={onOpenAddBooking}
              className="px-3.5 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/40 text-blue-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Booking</span>
            </button>
          )}
          {onOpenExpenseModal && (
            <button
              type="button"
              onClick={onOpenExpenseModal}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Expense</span>
            </button>
          )}
          <button
            type="button"
            onClick={onCloseRegister}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-[#FF5500]/25 hover:brightness-110 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Daily Report</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          ROW 1: COMPLETE REVENUE, SALES, MARGIN & PROFIT KPIs (8 CARDS)
      ===================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Revenue */}
        <div className="bg-[#120F0D] border border-white/[0.1] rounded-3xl p-5 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">Total Revenue (Sales)</span>
            <ShoppingBag className="w-4 h-4 text-[#FF5500]" />
          </div>
          <p className="font-serif font-black text-3xl text-white">${analytics.grossRevenue.toFixed(2)}</p>
          <span className="text-[11px] font-mono text-[#FFA000] block">
            {analytics.validOrdersCount} valid orders • Avg Bill: ${analytics.avgTicket.toFixed(2)}
          </span>
        </div>

        {/* 2. Gross Profit & Margin % */}
        <div className="bg-[#120F0D] border border-emerald-500/30 rounded-3xl p-5 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">Gross Profit & Margin</span>
            <Percent className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <p className="font-serif font-black text-3xl text-emerald-400">${analytics.grossProfit.toFixed(2)}</p>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold">
              {analytics.grossMarginPct}%
            </span>
          </div>
          <span className="text-[11px] font-mono text-white/60 block">
            After Est. Food Cost: ${analytics.totalFoodCost.toFixed(2)}
          </span>
        </div>

        {/* 3. Net Profit & Net Margin % */}
        <div className="bg-[#120F0D] border border-teal-500/30 rounded-3xl p-5 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">Net Profit & Net Margin</span>
            <TrendingUp className="w-4 h-4 text-teal-400" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <p className={`font-serif font-black text-3xl ${analytics.netProfit >= 0 ? 'text-teal-400' : 'text-red-400'}`}>
              ${analytics.netProfit.toFixed(2)}
            </p>
            <span
              className={`px-2 py-0.5 rounded-full font-mono text-xs font-bold ${
                analytics.netMarginPct >= 0 ? 'bg-teal-500/20 text-teal-300' : 'bg-red-500/20 text-red-300'
              }`}
            >
              {analytics.netMarginPct}%
            </span>
          </div>
          <span className="text-[11px] font-mono text-white/60 block">
            Minus Expenses: -${analytics.totalExpenses.toFixed(2)}
          </span>
        </div>

        {/* 4. Completed / Total Orders */}
        <div className="bg-[#120F0D] border border-white/[0.1] rounded-3xl p-5 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">Orders Overview</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif font-black text-3xl text-white">
            {analytics.completedCount} <span className="text-base text-white/40 font-mono">/ {analytics.totalOrdersCount}</span>
          </p>
          <span className="text-[11px] font-mono text-white/60 block">
            {analytics.activeCount} active • {analytics.cancelledCount} cancelled
          </span>
        </div>

        {/* 5. Online Sales & Orders */}
        <div className="bg-[#120F0D] border border-[#FF5500]/25 rounded-3xl p-5 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">Online Sales & Orders</span>
            <Globe className="w-4 h-4 text-[#FF5500]" />
          </div>
          <p className="font-serif font-black text-3xl text-[#FF5500]">${analytics.onlineRevenue.toFixed(2)}</p>
          <span className="text-[11px] font-mono text-white/65 block">
            {analytics.onlineCount} orders ({onlineSharePct}% share)
          </span>
        </div>

        {/* 6. Physical Restaurant Sales */}
        <div className="bg-[#120F0D] border border-[#FFA000]/25 rounded-3xl p-5 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">Physical Sales (Tables/POS)</span>
            <UtensilsCrossed className="w-4 h-4 text-[#FFA000]" />
          </div>
          <p className="font-serif font-black text-3xl text-[#FFA000]">${analytics.physicalRevenue.toFixed(2)}</p>
          <span className="text-[11px] font-mono text-white/65 block">
            {analytics.physicalCount} orders ({physicalSharePct}% share)
          </span>
        </div>

        {/* 7. Table Bookings */}
        <div className="bg-[#120F0D] border border-blue-500/25 rounded-3xl p-5 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">Table Bookings</span>
            <Calendar className="w-4 h-4 text-blue-400" />
          </div>
          <p className="font-serif font-black text-3xl text-blue-400">{analytics.bookingsTotal}</p>
          <span className="text-[11px] font-mono text-white/60 block">
            {analytics.bookingsSeated} seated • {analytics.totalGuestsBooked} guests
          </span>
        </div>

        {/* 8. Monthly Staff Payroll Obligation */}
        <div className="bg-[#120F0D] border border-purple-500/25 rounded-3xl p-5 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">Staff Payroll Liability</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <p className="font-serif font-black text-3xl text-purple-300">${analytics.totalPayrollDue.toFixed(0)}</p>
          <span className="text-[11px] font-mono text-white/60 block">
            {staffPayroll.length} active staff • {staffPayroll.filter((p) => !p.isPaid).length} unpaid
          </span>
        </div>
      </div>

      {/* =====================================================================
          ROW 2: REVENUE vs COST vs PROFIT + 4-CHANNEL MARGIN BREAKDOWN
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Channel Revenue, Cost & Margin Table */}
        <div className="lg:col-span-7 bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-lg text-white">Channel Revenue, Food Cost & Margin</h3>
              <p className="text-xs text-white/50">Sales & profitability across every restaurant order channel.</p>
            </div>
            <span className="font-mono text-xs px-3 py-1 rounded-full bg-white/5 text-white/70">
              {onlineSharePct}% Online / {physicalSharePct}% Physical
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-white/80">
              <thead className="bg-white/[0.04] text-white/50 uppercase font-mono text-[10px]">
                <tr>
                  <th className="p-3">Channel</th>
                  <th className="p-3 text-center">Orders</th>
                  <th className="p-3 text-right">Revenue</th>
                  <th className="p-3 text-right">Food Cost</th>
                  <th className="p-3 text-right">Profit</th>
                  <th className="p-3 text-right">Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {analytics.channels.map((ch) => (
                  <tr key={ch.id} className="hover:bg-white/[0.02]">
                    <td className="p-3 font-bold text-white">{ch.label}</td>
                    <td className="p-3 text-center font-mono">{ch.count}</td>
                    <td className="p-3 text-right font-mono text-white">${ch.revenue.toFixed(2)}</td>
                    <td className="p-3 text-right font-mono text-amber-300">-${ch.cost.toFixed(2)}</td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-400">${ch.profit.toFixed(2)}</td>
                    <td className="p-3 text-right font-mono">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold">
                        {ch.marginPct}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Profit Waterfall Visual */}
        <div className="lg:col-span-5 bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4">
          <h3 className="font-serif font-bold text-lg text-white">Revenue → Margin → Net Profit Bridge</h3>
          <div className="space-y-3 text-xs">
            {[
              { label: '1. Total Sales Revenue', val: analytics.grossRevenue, color: 'bg-[#FF5500]', text: 'text-white' },
              { label: '2. Food Cost (COGS)', val: analytics.totalFoodCost, color: 'bg-amber-500', text: 'text-amber-300', negative: true },
              { label: `3. Gross Profit (${analytics.grossMarginPct}% Margin)`, val: analytics.grossProfit, color: 'bg-emerald-500', text: 'text-emerald-400' },
              { label: '4. Daily Expenses & Bills', val: analytics.totalExpenses, color: 'bg-red-500', text: 'text-red-400', negative: true },
              { label: `5. Final Net Profit (${analytics.netMarginPct}%)`, val: analytics.netProfit, color: 'bg-teal-400', text: analytics.netProfit >= 0 ? 'text-teal-300' : 'text-red-400' },
            ].map((bar) => {
              const base = Math.max(analytics.grossRevenue, 1);
              const widthPct = Math.min(100, Math.max(4, Math.round((Math.abs(bar.val) / base) * 100)));
              return (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-white/70 font-medium">{bar.label}</span>
                    <span className={`font-mono font-bold ${bar.text}`}>
                      {bar.negative ? '-' : ''}${Math.abs(bar.val).toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden">
                    <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${widthPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* =====================================================================
          ROW 3: ALL ORDERS LEDGER (ONLINE + PHYSICAL) — FULL ADD / EDIT / DELETE
      ===================================================================== */}
      <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#FF5500]" />
              <h3 className="font-serif font-bold text-xl text-white">All Orders, Revenue & Profit Ledger (Add / Edit / Delete)</h3>
            </div>
            <p className="text-xs text-white/50">
              Every Online Delivery, Pickup, Dine-In Table & Counter order in one place with live status changes, profit margin & full editing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenAddOnlineOrder && (
              <button
                type="button"
                onClick={onOpenAddOnlineOrder}
                className="px-3 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E64A00] text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Online Order</span>
              </button>
            )}
            {onOpenAddPhysicalOrder && (
              <button
                type="button"
                onClick={onOpenAddPhysicalOrder}
                className="px-3 py-2 rounded-xl bg-[#FFA000] hover:bg-[#FFB300] text-black font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Physical Order</span>
              </button>
            )}
          </div>
        </div>

        {/* Channel Filter + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: `All (${orders.length})` },
              { id: 'online_delivery', label: '🛵 Delivery' },
              { id: 'online_pickup', label: '🚗 Pickup' },
              { id: 'dine_in', label: '🍽️ Dine-In' },
              { id: 'counter_pos', label: '🛍️ Counter' },
            ].map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  sound.playPop();
                  setChannelFilter(ch.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                  channelFilter === ch.id
                    ? 'bg-[#FF5500] text-white'
                    : 'bg-white/[0.04] text-white/60 hover:text-white'
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search #Order, customer, table..."
              className="w-full bg-black/50 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-[#FF5500]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-white/80">
            <thead className="bg-white/[0.04] text-white/50 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-3.5">Order ID</th>
                <th className="p-3.5">Customer / Table</th>
                <th className="p-3.5">Channel</th>
                <th className="p-3.5 text-right">Revenue</th>
                <th className="p-3.5 text-right">Est. Cost</th>
                <th className="p-3.5 text-right">Profit & Margin</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions (Edit / Delete)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-white/40">
                    No orders match your filter. Click &ldquo;Add Online Order&rdquo; or &ldquo;Add Physical Order&rdquo; above to create one.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const isPhys = isPhysicalOrderType(ord.type);
                  const rowStage = isPhys ? normalizePhysicalStage(ord.status) : normalizeOrderStage(ord.status);
                  const rowStageOptions = isPhys
                    ? [...PHYSICAL_ORDER_STAGES, { id: 'cancelled', label: 'Cancelled' }]
                    : [...ONLINE_ORDER_STAGES, { id: 'cancelled', label: 'Cancelled' }];
                  const paySt = inferPaymentStatus(ord);
                  const fin = analytics.orderFinancials[ord.id] || {
                    revenue: Number(ord.total || 0),
                    foodCost: 0,
                    profit: Number(ord.total || 0),
                    marginPct: 0,
                  };
                  const isCancelled = rowStage === 'cancelled';

                  return (
                    <tr key={ord.id} className={`hover:bg-white/[0.02] ${isCancelled ? 'opacity-50' : ''}`}>
                      <td className="p-3.5">
                        <span className="font-mono font-bold text-white block">{ord.id}</span>
                        <span className="text-[10px] text-white/40">
                          {new Date(ord.placedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className="font-bold text-white block">{ord.customerName}</span>
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                          <span className="text-[10px] text-white/50">
                            {(ord.items || []).reduce((s, i) => s + Number(i.qty || 1), 0)} items • {ord.paymentMethod}
                          </span>
                          <span
                            className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                              paySt === 'paid'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : paySt === 'partial'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-white/10 text-white/60'
                            }`}
                          >
                            {paySt}
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold">
                          {ord.type === 'online_delivery'
                            ? '🛵 Delivery'
                            : ord.type === 'online_pickup'
                            ? '🚗 Pickup'
                            : ord.type === 'dine_in'
                            ? `🍽️ Table ${ord.tableNumber || '?'}`
                            : '🛍️ Counter'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-white">
                        <span>{isCancelled ? '$0.00' : `$${fin.revenue.toFixed(2)}`}</span>
                        {!isCancelled && (ord.taxAmount > 0 || ord.extraChargesTotal > 0 || ord.serviceChargeAmount > 0) && (
                          <span className="text-[9px] text-amber-300/80 block font-normal">
                            {ord.taxAmount > 0 ? `+GST $${Number(ord.taxAmount).toFixed(1)} ` : ''}
                            {(ord.extraChargesTotal > 0 || ord.serviceChargeAmount > 0)
                              ? `+Chg $${(Number(ord.extraChargesTotal || 0) + Number(ord.serviceChargeAmount || 0)).toFixed(1)}`
                              : ''}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-right font-mono text-amber-300">
                        {isCancelled ? '$0.00' : `$${fin.foodCost.toFixed(2)}`}
                      </td>
                      <td className="p-3.5 text-right font-mono">
                        {isCancelled ? (
                          <span className="text-red-400">Cancelled</span>
                        ) : (
                          <div>
                            <span className="font-bold text-emerald-400 block">${fin.profit.toFixed(2)}</span>
                            <span className="text-[10px] text-emerald-300/80">{fin.marginPct}% margin</span>
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 space-y-1">
                        <select
                          value={rowStage}
                          onChange={(e) => onUpdateOrderStatus && onUpdateOrderStatus(ord.id, e.target.value)}
                          className="w-full bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-[11px] font-bold text-[#FFA000] outline-none"
                        >
                          {rowStageOptions.map((opt) => (
                            <option key={opt.id} value={opt.id} className="bg-[#120F0D] text-white">
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          value={paySt}
                          onChange={(e) => {
                            sound.playPop();
                            const nextPs = e.target.value;
                            if (setOrders) {
                              setOrders(
                                settleOrderBill(ord.id, {
                                  paymentStatus: nextPs,
                                  amountPaid: nextPs === 'paid' ? Number(ord.total || 0) : Number(ord.amountPaid || 0),
                                })
                              );
                            }
                          }}
                          className="w-full bg-black/60 border border-white/10 rounded-lg px-2 py-0.5 text-[10px] font-bold text-emerald-300 outline-none"
                        >
                          {PAYMENT_STATUS_OPTIONS.map((ps) => (
                            <option key={ps.id} value={ps.id} className="bg-[#120F0D] text-white">
                              Pay: {ps.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {onOpenEditOrder && (
                            <button
                              type="button"
                              onClick={() => onOpenEditOrder(ord)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 text-white/60 hover:text-blue-300 cursor-pointer"
                              title="Edit Order"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {setOrders && (
                            <button
                              type="button"
                              onClick={() => {
                                sound.playPop();
                                setOrders(deleteOrder(ord.id));
                              }}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 cursor-pointer"
                              title="Delete Order"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {onPrintOrderReceipt && (
                            <button
                              type="button"
                              onClick={() => onPrintOrderReceipt(ord)}
                              className="px-2 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                              title="Open Complete Billing & Print Invoice"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              <span>Bill</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =====================================================================
          ROW 4: PRODUCTS BOUGHT BY CUSTOMERS + EDITABLE COST & MARGIN %
      ===================================================================== */}
      <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-[#FFA000]" />
              <h3 className="font-serif font-bold text-xl text-white">Products Sold, Food Cost & Profit Margin</h3>
            </div>
            <p className="text-xs text-white/50">
              Edit any dish&apos;s <strong className="text-white">Unit Cost ($)</strong> right in the table to see real-time dish profit and margin %.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search dish name..."
              className="w-full bg-black/50 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-[#FF5500]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-white/80">
            <thead className="bg-white/[0.04] text-white/50 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-3.5">#</th>
                <th className="p-3.5">Dish / Product Name</th>
                <th className="p-3.5 text-center">Online / Physical</th>
                <th className="p-3.5 text-center">Total Qty</th>
                <th className="p-3.5 text-right">Sell Price</th>
                <th className="p-3.5 text-center">Unit Cost ($ Edit)</th>
                <th className="p-3.5 text-right">Revenue</th>
                <th className="p-3.5 text-right">Profit & Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-white/40">
                    No sold items match your search.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod, idx) => {
                  const pct = Math.max(8, Math.round((prod.totalQty / maxProductQty) * 100));
                  return (
                    <tr key={prod.name} className="hover:bg-white/[0.02]">
                      <td className="p-3.5 font-mono text-white/40">{idx + 1}</td>
                      <td className="p-3.5">
                        <span className="font-bold text-white block">{prod.name}</span>
                        <div className="w-28 bg-white/10 h-1.5 rounded-full overflow-hidden mt-1.5">
                          <div className="bg-gradient-to-r from-[#FF5500] to-[#FFA000] h-full rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="p-3.5 text-center font-mono">
                        <span className="text-[#FF5500]">{prod.onlineQty}</span> /{' '}
                        <span className="text-[#FFA000]">{prod.physicalQty}</span>
                      </td>
                      <td className="p-3.5 text-center font-mono font-black text-white text-sm">{prod.totalQty}</td>
                      <td className="p-3.5 text-right font-mono">${prod.unitPrice.toFixed(2)}</td>
                      <td className="p-3.5 text-center">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={prod.unitCost}
                          onChange={(e) => handleUnitCostChange(prod.name, e.target.value)}
                          className="w-20 bg-black/60 border border-white/15 focus:border-[#FF5500] rounded-lg px-2 py-1 text-xs font-mono text-amber-300 text-center outline-none"
                        />
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-white">${prod.revenue.toFixed(2)}</td>
                      <td className="p-3.5 text-right font-mono">
                        <span className={`font-bold block ${prod.profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          ${prod.profit.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-emerald-300/80">{prod.marginPct}% margin</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =====================================================================
          ROW 5: TABLE BOOKINGS (ADD/EDIT/DELETE) + CASH DRAWER + EXPENSES (ADD/EDIT/DELETE)
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Table Bookings Manager */}
        <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif font-bold text-lg text-white">Table Bookings</h3>
              <p className="text-[11px] text-white/50">Add, edit, or delete guest bookings.</p>
            </div>
            {onOpenAddBooking && (
              <button
                type="button"
                onClick={onOpenAddBooking}
                className="px-3 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/35 text-blue-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {reservations.length === 0 ? (
              <p className="text-xs text-white/40 py-6 text-center">No table bookings yet.</p>
            ) : (
              reservations.map((res) => (
                <div key={res.id} className="p-3.5 bg-black/40 border border-white/10 rounded-2xl space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-xs text-white">{res.guestName || res.name || 'Guest'}</h4>
                      <span className="text-[10px] font-mono text-[#FFA000]">
                        {res.date} • {res.time} • {res.partySize} Guests {res.tableNumber ? `• Table ${res.tableNumber}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {onOpenEditBooking && (
                        <button
                          type="button"
                          onClick={() => onOpenEditBooking(res)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 text-white/50 hover:text-blue-300 cursor-pointer"
                          title="Edit Booking"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                      )}
                      {setReservations && (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playPop();
                            setReservations(deleteReservation(res.id));
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 cursor-pointer"
                          title="Delete Booking"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {onUpdateReservationStatus && (
                    <div className="flex items-center gap-1.5 pt-1">
                      {['confirmed', 'seated', 'completed', 'cancelled'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateReservationStatus(res.id, st)}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize cursor-pointer ${
                            res.status === st ? 'bg-[#FF5500] text-white' : 'bg-white/5 text-white/50 hover:text-white'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* 2. Cash Drawer Reconciliation */}
        <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-[#FF5500]" />
              <div>
                <h3 className="font-serif font-bold text-lg text-white">Cash Register</h3>
                <p className="text-[11px] text-white/50">{cashDrawer.drawerId} • Shift drawer</p>
              </div>
            </div>
            {setCashDrawerState && !editingDrawer && (
              <button
                type="button"
                onClick={() => {
                  sound.playPop();
                  setDrawerDraft({
                    startingFloat: String(cashDrawer.startingFloat ?? 250),
                    cashPayouts: String(cashDrawer.cashPayouts ?? 0),
                  });
                  setEditingDrawer(true);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3 h-3 text-[#FFA000]" />
                <span>Edit</span>
              </button>
            )}
          </div>

          {editingDrawer ? (
            <div className="p-3.5 bg-black/50 border border-[#FF5500]/40 rounded-2xl space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Opening Float ($)</label>
                  <input
                    type="number"
                    value={drawerDraft.startingFloat}
                    onChange={(e) => setDrawerDraft((d) => ({ ...d, startingFloat: e.target.value }))}
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Cash Payouts ($)</label>
                  <input
                    type="number"
                    value={drawerDraft.cashPayouts}
                    onChange={(e) => setDrawerDraft((d) => ({ ...d, cashPayouts: e.target.value }))}
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingDrawer(false)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 text-xs text-white/70 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playChime();
                    const updated = updateCashDrawerConfig({
                      startingFloat: Number(drawerDraft.startingFloat) || 0,
                      cashPayouts: Number(drawerDraft.cashPayouts) || 0,
                    });
                    if (setCashDrawerState) setCashDrawerState(updated);
                    setEditingDrawer(false);
                  }}
                  className="px-3 py-1 rounded-lg bg-emerald-500 text-black font-bold text-xs cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-black/40 rounded-2xl border border-white/5">
                <span className="text-[10px] text-white/40 uppercase font-bold">Opening Float</span>
                <p className="font-mono font-bold text-lg text-white mt-0.5">${Number(cashDrawer.startingFloat || 0).toFixed(2)}</p>
              </div>
              <div className="p-3 bg-black/40 rounded-2xl border border-white/5">
                <span className="text-[10px] text-white/40 uppercase font-bold">Cash Sales In</span>
                <p className="font-mono font-bold text-lg text-emerald-400 mt-0.5">${Number(cashDrawer.cashInSales || 0).toFixed(2)}</p>
              </div>
              <div className="p-3 bg-black/40 rounded-2xl border border-white/5">
                <span className="text-[10px] text-white/40 uppercase font-bold">Cash Payouts</span>
                <p className="font-mono font-bold text-lg text-red-400 mt-0.5">-${Number(cashDrawer.cashPayouts || 0).toFixed(2)}</p>
              </div>
              <div className="p-3 bg-black/40 rounded-2xl border border-white/5">
                <span className="text-[10px] text-white/40 uppercase font-bold">Expected Cash</span>
                <p className="font-mono font-bold text-lg text-[#FF5500] mt-0.5">${expectedCash.toFixed(2)}</p>
              </div>
            </div>
          )}

          <div className="p-3.5 bg-black/40 border border-white/10 rounded-2xl flex items-center justify-between gap-2">
            <div>
              <label className="text-[10px] font-bold text-white/60 block mb-1">Actual Cash Counted ($):</label>
              <input
                type="number"
                value={actualCashCounted}
                onChange={(e) => setActualCashCounted(e.target.value)}
                placeholder={expectedCash.toFixed(2)}
                className="bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white w-32"
              />
            </div>
            <div className="text-right">
              <span className="text-[10px] text-white/40 uppercase font-bold block">Variance</span>
              <span className={`font-mono font-black text-base ${variance === 0 ? 'text-emerald-400' : variance > 0 ? 'text-blue-400' : 'text-red-400'}`}>
                {variance >= 0 ? `+$${variance.toFixed(2)}` : `-$${Math.abs(variance).toFixed(2)}`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseRegister}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Receipt className="w-4 h-4" />
            <span>Close Register & Print Report</span>
          </button>
        </div>

        {/* 3. Daily Expenses (Add / Edit / Delete) */}
        <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif font-bold text-lg text-white">Daily Expenses</h3>
              <p className="text-[11px] text-white/50">Meat, spices, charcoal, utilities.</p>
            </div>
            {onOpenExpenseModal && (
              <button
                type="button"
                onClick={onOpenExpenseModal}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {expenses.map((exp) =>
              editingExpenseId === exp.id ? (
                <div key={exp.id} className="p-3 bg-black/60 rounded-2xl border border-[#FF5500]/40 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={expenseDraft.title}
                      onChange={(e) => setExpenseDraft((d) => ({ ...d, title: e.target.value }))}
                      placeholder="Title"
                      className="col-span-2 bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={expenseDraft.category}
                      onChange={(e) => setExpenseDraft((d) => ({ ...d, category: e.target.value }))}
                      placeholder="Category"
                      className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={expenseDraft.amount}
                      onChange={(e) => setExpenseDraft((d) => ({ ...d, amount: e.target.value }))}
                      placeholder="Amount ($)"
                      className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono text-white"
                    />
                  </div>
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingExpenseId(null)}
                      className="p-1.5 rounded-lg bg-white/10 text-white/70 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playChime();
                        setExpensesState(
                          editExpense(exp.id, {
                            title: expenseDraft.title.trim() || exp.title,
                            category: expenseDraft.category.trim() || exp.category,
                            amount: Number(expenseDraft.amount) || 0,
                          })
                        );
                        setEditingExpenseId(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 text-black font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div key={exp.id} className="p-3 bg-black/40 rounded-2xl border border-white/5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs text-white truncate">{exp.title}</h4>
                    <span className="text-[10px] text-white/40">{exp.category} • {exp.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono font-bold text-xs text-red-400">-${Number(exp.amount).toFixed(2)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playPop();
                        setEditingExpenseId(exp.id);
                        setExpenseDraft({
                          title: exp.title || '',
                          category: exp.category || 'Operations',
                          amount: String(exp.amount ?? 0),
                          date: exp.date || '',
                        });
                      }}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 text-white/50 hover:text-blue-300 cursor-pointer"
                      title="Edit Expense"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playPop();
                        setExpensesState(deleteExpense(exp.id));
                      }}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 cursor-pointer"
                      title="Delete Expense"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )
            )}
          </div>

          <div className="p-3.5 bg-white/[0.03] border border-white/10 rounded-2xl flex items-center justify-between text-xs">
            <span className="text-white/60">Total Daily Expenses:</span>
            <span className="font-mono font-bold text-base text-red-400">-${analytics.totalExpenses.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
