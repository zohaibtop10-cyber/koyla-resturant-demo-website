import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UtensilsCrossed,
  ChefHat,
  Calendar,
  Layers,
  BarChart3,
  Flame,
  Clock,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Plus,
  Printer,
  Bell,
  Volume2,
  VolumeX,
  ExternalLink,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  X,
  Sparkles,
  ShoppingBag,
  Lock,
  Unlock,
  KeyRound,
  RotateCcw,
  Check,
  Package,
  Users,
  Coins,
  Receipt,
  FileText,
  BadgeAlert,
  ArrowRight,
  ShieldCheck,
  Globe,
  Palette,
  Edit3,
  Percent,
  Sliders,
  Wallet,
  CreditCard,
  Building,
  UserCheck,
  Crown,
  ChevronRight,
  Eye,
  Settings,
  Trash2,
  Bike,
} from 'lucide-react';
import {
  getOrders,
  updateOrderStatus,
  saveOrder,
  editOrder,
  deleteOrder,
  getOnlineOrders,
  getOfflineOrders,
  getReservations,
  updateReservationStatus,
  saveReservation,
  editReservation,
  deleteReservation,
  RESTAURANT_TABLES,
  getTablesCatalog,
  addTable,
  editTable,
  deleteTable,
  getTablesState,
  setTableOverrideStatus,
  getInventoryState,
  toggleDishStock,
  getRawIngredients,
  restockIngredient,
  getCashDrawer,
  closeCashDrawer,
  getClockRecords,
  toggleStaffClock,
  STAFF_PROFILES,
  getStaffSession,
  loginWithPin,
  logoutStaffSession,
  getRolePermissions,
  updateRolePermission,
  hasFeatureAccess,
  getWebsiteCMS,
  saveWebsiteCMS,
  INITIAL_CMS,
  getStaffPayroll,
  saveStaffPayroll,
  getExpenses,
  addExpense,
  getOwnerSettings,
  getAuditLogs,
  getStaffDirectory,
  appendAuditLog,
  PHYSICAL_ORDER_STAGES,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  normalizePhysicalStage,
  normalizeOrderStage,
  inferPaymentStatus,
  settleOrderBill,
  calculateOrderBill,
  DEFAULT_CHARGE_TEMPLATES,
  subscribeRMS,
} from '../services/restaurantStore';
import { MENU_ITEMS } from '../components/flavoro/FullMenuCatalog';
import WebsiteCmsEditor from '../components/rms/WebsiteCmsEditor';
import SalesDashboardTab from '../components/rms/SalesDashboardTab';
import StaffManagementTab from '../components/rms/StaffManagementTab';
import OnlineOrdersTab from '../components/rms/OnlineOrdersTab';
import RiderPortalTab from '../components/rms/RiderPortalTab';
import OwnerControlsTab from '../components/rms/OwnerControlsTab';
import BillingModal from '../components/rms/BillingModal';
import OrderBillBuilder from '../components/rms/OrderBillBuilder';
import { OrderEditorModal, BookingEditorModal, TableEditorModal } from '../components/rms/OrderAndBookingModals';
import { sound } from '../utils/audio';

export default function AdminManagementPage({ onNavigateHome }) {
  // Standalone Rider Portal toggle (accessible directly via ?portal=rider or header button)
  const [isRiderPortalStandalone, setIsRiderPortalStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('portal') === 'rider';
  });

  // Staff Auth & Lock State
  const [currentStaff, setCurrentStaff] = useState(() => getStaffSession() || STAFF_PROFILES[0]);
  const [isLocked, setIsLocked] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [selectedStaffForPin, setSelectedStaffForPin] = useState(STAFF_PROFILES[0]);

  // Subsystem Navigation: 'sales_money' (Complete System Dashboard) | 'online_orders' | 'rider_dispatch' | 'offline_orders' | 'tables' | 'cms' | 'staff_payroll' | 'owner_permissions'
  const [activeTab, setActiveTab] = useState('sales_money');

  // Subsystem Data States
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [inventory, setInventory] = useState({});
  const [rawIngredients, setRawIngredients] = useState([]);
  const [cashDrawer, setCashDrawerState] = useState(getCashDrawer());
  const [clockRecords, setClockRecords] = useState([]);
  const [tablesCatalog, setTablesCatalog] = useState(() => getTablesCatalog());
  const [tablesState, setTablesState] = useState({});
  const [rolePermissions, setRolePermissionsState] = useState(getRolePermissions());
  const [ownerSettings, setOwnerSettingsState] = useState(() => getOwnerSettings());
  const [auditLogs, setAuditLogsState] = useState(() => getAuditLogs());
  const [staffDirectory, setStaffDirectoryState] = useState(() => getStaffDirectory());
  const [websiteCMS, setWebsiteCMSState] = useState(getWebsiteCMS());
  const [staffPayroll, setStaffPayrollState] = useState(getStaffPayroll());
  const [expenses, setExpensesState] = useState(getExpenses());

  // CRUD Modal States
  const [orderModalConfig, setOrderModalConfig] = useState({ open: false, mode: 'online_delivery', editing: null });
  const [bookingModalConfig, setBookingModalConfig] = useState({ open: false, editing: null });
  const [tableModalConfig, setTableModalConfig] = useState({ open: false, editing: null });

  // Subsystem Sub-Filters
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [onlineStatusFilter, setOnlineStatusFilter] = useState('all'); // 'all' | 'pending' | 'cooking' | 'ready' | 'completed' | 'cancelled'
  const [offlineStatusFilter, setOfflineStatusFilter] = useState('all');
  const [offlineChannelFilter, setOfflineChannelFilter] = useState('all'); // 'all' | 'dine_in' | 'counter_pos'
  const [tableZoneFilter, setTableZoneFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [bookingDateFilter, setBookingDateFilter] = useState('all'); // 'all' | 'today' | 'upcoming'
  const [cmsSubSection, setCmsSubSection] = useState('theme'); // 'theme' | 'hero' | 'offers' | 'menu' | 'contact'
  const [isCmsSaved, setIsCmsSaved] = useState(false);

  // Modals & Drawers
  const [isPosModalOpen, setIsPosModalOpen] = useState(false);
  const [posOrderType, setPosOrderType] = useState('dine_in'); // 'dine_in' | 'counter_pos'
  const [posOrderStatus, setPosOrderStatus] = useState('ordered'); // 'not_ordered' | 'ordered' | 'placed'
  const [selectedTableForPos, setSelectedTableForPos] = useState(1);
  const [posGuestName, setPosGuestName] = useState('');
  const [posPaymentMethod, setPosPaymentMethod] = useState('Cash');
  const [posPaymentStatus, setPosPaymentStatus] = useState('unpaid');
  const [posServerName, setPosServerName] = useState('Marco Vieri');
  const [posSelectedItems, setPosSelectedItems] = useState([]);
  const [posNotes, setPosNotes] = useState('');
  const [posDiscountType, setPosDiscountType] = useState('fixed');
  const [posDiscountValue, setPosDiscountValue] = useState(0);
  const [posTaxEnabled, setPosTaxEnabled] = useState(false);
  const [posTaxRate, setPosTaxRate] = useState(16);
  const [posServiceEnabled, setPosServiceEnabled] = useState(false);
  const [posServiceRate, setPosServiceRate] = useState(0);
  const [posExtraCharges, setPosExtraCharges] = useState([]);
  const [receiptModalOrder, setReceiptModalOrder] = useState(null);
  const [selectedTableDetails, setSelectedTableDetails] = useState(null);
  const [zReportModalData, setZReportModalData] = useState(null);
  const [restockModalItem, setRestockModalItem] = useState(null);
  const [restockAmount, setRestockAmount] = useState(5);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [newExpenseTitle, setNewExpenseTitle] = useState('');
  const [newExpenseAmount, setNewExpenseAmount] = useState('');
  const [newExpenseCategory, setNewExpenseCategory] = useState('Food & Ingredients');

  // Sync state on mount and listen to live events
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const session = getStaffSession();
    if (!session) {
      const res = loginWithPin('0000');
      if (res.success) {
        setCurrentStaff(res.staff);
      }
    }
    refreshAllData();

    const unsubscribe = subscribeRMS((event, payload) => {
      refreshAllData();
      if (event === 'NEW_ORDER' && soundEnabled) {
        sound.playChime();
      }
      if (event === 'CMS_UPDATED') {
        setWebsiteCMSState(getWebsiteCMS());
      }
      if (event === 'PERMISSIONS_UPDATED') {
        setRolePermissionsState(getRolePermissions());
      }
      if (event === 'OWNER_SETTINGS_UPDATED') {
        setOwnerSettingsState(getOwnerSettings());
      }
      if (event === 'AUDIT_LOG_UPDATED') {
        setAuditLogsState(getAuditLogs());
      }
      if (event === 'STAFF_DIRECTORY_UPDATED') {
        setStaffDirectoryState(getStaffDirectory());
      }
      if (event === 'FORCE_STAFF_LOGOUT') {
        const active = getStaffSession();
        const isOwnerAcc = active?.roleKey === 'owner' || active?.role === 'Owner';
        if (!isOwnerAcc) {
          logoutStaffSession();
          setIsLocked(true);
          setPinError('Session locked remotely by Restaurant Owner.');
        }
      }
    });

    return () => unsubscribe();
  }, [soundEnabled]);

  // Auto-Lock Inactivity Timer controlled by Owner Security Vault
  useEffect(() => {
    const mins = Number(ownerSettings?.autoLockMinutes || 0);
    if (!mins || isLocked) return;
    let timerId;
    const resetTimer = () => {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        setIsLocked(true);
        setEnteredPin('');
      }, mins * 60 * 1000);
    };
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      clearTimeout(timerId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [ownerSettings?.autoLockMinutes, isLocked]);

  const refreshAllData = () => {
    setOrders(getOrders());
    setReservations(getReservations());
    setInventory(getInventoryState());
    setRawIngredients(getRawIngredients());
    setCashDrawerState(getCashDrawer());
    setClockRecords(getClockRecords());
    setTablesCatalog(getTablesCatalog());
    setTablesState(getTablesState());
    setRolePermissionsState(getRolePermissions());
    setOwnerSettingsState(getOwnerSettings());
    setAuditLogsState(getAuditLogs());
    setStaffDirectoryState(getStaffDirectory());
    setWebsiteCMSState(getWebsiteCMS());
    setStaffPayrollState(getStaffPayroll());
    setExpensesState(getExpenses());
  };

  // Shift & Financial Calculations
  const totalShiftRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const onlineOrdersList = orders.filter((o) => o.type.startsWith('online'));
  const offlineOrdersList = orders.filter((o) => o.type === 'dine_in' || o.type === 'counter_pos');
  const onlineRevenue = onlineOrdersList.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const offlineRevenue = offlineOrdersList.reduce((sum, o) => sum + Number(o.total || 0), 0);

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const dynamicTaxRate = Number(ownerSettings?.taxRate ?? 16) / 100;
  const estimatedTax = totalShiftRevenue * dynamicTaxRate;
  const estimatedNetProfit = totalShiftRevenue - estimatedTax - totalExpenses;

  const pendingCookingCount = orders.filter((o) => o.status === 'pending' || o.status === 'cooking').length;
  const activeSeatedTablesCount = tablesCatalog.filter((t) => {
    const override = tablesState[t.id];
    if (override?.status === 'free') return false;
    if (override?.status === 'seated') return true;
    const res = reservations.find((r) => r.tableNumber === t.id && r.status === 'seated');
    return !!res;
  }).length;

  // PIN Keypad Handlers
  const handlePinDigit = (digit) => {
    sound.playPop();
    setPinError('');
    if (enteredPin.length < 4) {
      const next = enteredPin + digit;
      setEnteredPin(next);
      if (next.length === 4) {
        const res = loginWithPin(next);
        if (res.success) {
          sound.playChime();
          setCurrentStaff(res.staff);
          setIsLocked(false);
          setEnteredPin('');
        } else {
          sound.playError ? sound.playError() : sound.playPop();
          setPinError('Invalid 4-digit PIN. (Owner: 0000 | Manager: 1234 | Chef: 5678 | Staff: 2222 | Reception: 3333)');
          setTimeout(() => setEnteredPin(''), 1000);
        }
      }
    }
  };

  const handleClearPin = () => {
    sound.playPop();
    setEnteredPin('');
    setPinError('');
  };

  const handleLockTerminal = () => {
    sound.playPop();
    setIsLocked(true);
    setEnteredPin('');
    setPinError('');
  };

  // Order Operations
  const handleUpdateStatus = (orderId, newStatus, meta = {}) => {
    sound.playPop();
    const updated = updateOrderStatus(orderId, newStatus, meta);
    setOrders(updated);
    setRawIngredients(getRawIngredients());
  };

  const posBill = calculateOrderBill(
    { type: posOrderType },
    {
      type: posOrderType,
      items: posSelectedItems,
      discountType: posDiscountType,
      discountValue: posDiscountValue,
      taxEnabled: posTaxEnabled,
      taxRate: posTaxRate,
      serviceChargeEnabled: posServiceEnabled,
      serviceChargeRate: posServiceRate,
      extraCharges: posExtraCharges,
      paymentStatus: posPaymentStatus,
    },
    ownerSettings
  );

  // POS Order Submission (Dine-In Table or Counter Takeaway)
  const handlePosSubmit = () => {
    if (posSelectedItems.length === 0 && posOrderStatus !== 'not_ordered') return;
    sound.playAdd();

    const orderTotal = posBill.grandTotal;
    const isDineIn = posOrderType === 'dine_in';
    const newPosOrder = {
      customerName: posGuestName.trim() || (isDineIn ? `Table ${selectedTableForPos} Guest` : 'Walk-In Takeaway Guest'),
      type: isDineIn ? 'dine_in' : 'counter_pos',
      status: posOrderStatus,
      tableNumber: isDineIn ? Number(selectedTableForPos) : null,
      items: posSelectedItems,
      subtotal: posBill.subtotal,
      discount: posBill.discountAmount,
      discountType: posDiscountType,
      discountValue: Number(posDiscountValue) || 0,
      taxEnabled: posTaxEnabled,
      taxRate: posTaxRate,
      taxAmount: posBill.taxAmount,
      serviceChargeEnabled: posServiceEnabled,
      serviceChargeRate: posServiceRate,
      serviceChargeAmount: posBill.serviceChargeAmount,
      extraCharges: posBill.extraCharges,
      extraChargesTotal: posBill.extraChargesTotal,
      total: orderTotal,
      paymentMethod: posPaymentMethod,
      paymentStatus: posPaymentStatus,
      amountPaid: posPaymentStatus === 'paid' ? orderTotal : 0,
      serverName: posServerName || currentStaff?.name || 'Staff',
      notes: posNotes || `Server: ${posServerName || currentStaff?.name || 'Staff'} • Tell chef verbally`,
    };

    saveOrder(newPosOrder);
    if (isDineIn) {
      setTableOverrideStatus(selectedTableForPos, 'seated', {
        guestName: newPosOrder.customerName,
        seatedAt: new Date().toISOString(),
        partySize: 2,
      });
    }

    setOrders(getOrders());
    setTablesState(getTablesState());
    setIsPosModalOpen(false);
    setPosSelectedItems([]);
    setPosOrderStatus('ordered');
    setPosPaymentStatus('unpaid');
    setPosDiscountValue(0);
    setPosTaxEnabled(Boolean(ownerSettings?.autoApplyGst));
    setPosServiceEnabled(false);
    setPosExtraCharges([]);
    setPosNotes('');
    setPosGuestName('');
  };

  const handleAddPosItem = (dish) => {
    sound.playPop();
    setPosSelectedItems((prev) => {
      const existing = prev.find((i) => i.id === dish.id);
      if (existing) {
        return prev.map((i) => (i.id === dish.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { id: dish.id, name: dish.name, price: dish.price, qty: 1 }];
    });
  };

  const handleUpdatePosItemQty = (dishId, delta) => {
    sound.playPop();
    setPosSelectedItems((prev) =>
      prev
        .map((i) => (i.id === dishId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  // Table Status Changes
  const handleSetTableStatus = (tableId, status) => {
    sound.playPop();
    setTableOverrideStatus(tableId, status);
    setTablesState(getTablesState());
    if (selectedTableDetails && selectedTableDetails.id === tableId) {
      setSelectedTableDetails((prev) => ({ ...prev, overrideStatus: status }));
    }
  };

  // CMS Save Handler
  const handleSaveCMS = (partialCMS) => {
    if (!hasFeatureAccess(currentStaff, 'can_publish_cms')) {
      alert('Owner Control Guardrail: Your role is blocked from publishing live Website CMS changes.');
      return;
    }
    sound.playChime();
    const updated = saveWebsiteCMS(partialCMS);
    setWebsiteCMSState(updated);
    appendAuditLog({
      actor: currentStaff?.name || 'Staff',
      role: currentStaff?.role || 'Staff',
      category: 'cms',
      action: 'Updated Website CMS',
      detail: 'Published live CMS update to public website.',
    });
    setIsCmsSaved(true);
    setTimeout(() => setIsCmsSaved(false), 2500);
  };

  // Owner Permission Toggle
  const handleTogglePermission = (roleKey, featureKey, currentVal) => {
    sound.playPop();
    const updated = updateRolePermission(roleKey, featureKey, !currentVal);
    setRolePermissionsState(updated);
  };

  // Add Expense Handler
  const handleAddExpenseSubmit = (e) => {
    e.preventDefault();
    if (!newExpenseTitle || !newExpenseAmount) return;
    sound.playAdd();
    const updated = addExpense({
      title: newExpenseTitle,
      amount: Number(newExpenseAmount),
      category: newExpenseCategory,
    });
    setExpensesState(updated);
    setNewExpenseTitle('');
    setNewExpenseAmount('');
    setIsExpenseModalOpen(false);
  };

  // Restock Raw Ingredient
  const handleRestock = () => {
    if (!restockModalItem) return;
    sound.playChime();
    const updated = restockIngredient(restockModalItem.id, restockAmount);
    setRawIngredients(updated);
    setRestockModalItem(null);
  };

  // Cash Drawer Close & Z-Report
  const handleCloseRegister = () => {
    sound.playChime();
    const expected = cashDrawer.startingFloat + cashDrawer.cashInSales - cashDrawer.cashPayouts;
    const report = closeCashDrawer(expected, currentStaff?.name || 'Malik Usman');
    setCashDrawerState(getCashDrawer());
    setZReportModalData(report);
  };

  // Staff Timeclock Toggle
  const handleToggleClock = (staffId) => {
    sound.playPop();
    const updated = toggleStaffClock(staffId);
    setClockRecords(updated);
  };

  // Filtered Online vs Offline Orders
  const filteredOnlineOrders = onlineOrdersList.filter((ord) => {
    if (onlineStatusFilter !== 'all' && ord.status !== onlineStatusFilter) return false;
    return true;
  });

  const filteredOfflineOrders = offlineOrdersList.filter((ord) => {
    if (offlineChannelFilter !== 'all' && ord.type !== offlineChannelFilter) return false;
    if (offlineStatusFilter !== 'all') {
      const norm = normalizePhysicalStage(ord.status);
      if (norm !== offlineStatusFilter) return false;
    }
    return true;
  });

  const activeOrdersCount = orders.filter((o) => normalizeOrderStage(o.status) !== 'completed' && o.status !== 'cancelled').length;

  const isOwner = currentStaff?.roleKey === 'owner' || currentStaff?.role === 'Owner' || currentStaff?.role === 'Owner & Founder';

  // Subsystem Definition List with Icons & Permissions (No KDS - Pakistani Verbal Kitchen Workflow)
  const riderQueueCount = onlineOrdersList.filter(
    (o) => o.type === 'online_delivery' && ['ready', 'accepted', 'picked_up', 'on_the_way'].includes(normalizeOrderStage(o.status))
  ).length;
  const rmsCms = websiteCMS?.rmsPortal || {};
  const rmsTabLabels = rmsCms.tabLabels || {};
  const SUBSYSTEM_MODULES = [
    { id: 'sales_money', label: rmsTabLabels.sales_money || '1. System Dashboard', icon: BarChart3, count: orders.length, color: '#EC4899' },
    { id: 'online_orders', label: rmsTabLabels.online_orders || '2. Online Orders', icon: Globe, count: onlineOrdersList.length, color: '#FF5500' },
    { id: 'rider_dispatch', label: rmsTabLabels.rider_dispatch || '3. Rider System', icon: Bike, count: riderQueueCount, color: '#06B6D4' },
    { id: 'offline_orders', label: rmsTabLabels.offline_orders || '4. Physical Orders', icon: UtensilsCrossed, count: offlineOrdersList.length, color: '#FFA000' },
    { id: 'tables', label: rmsTabLabels.tables || '5. Tables & Bookings', icon: Calendar, count: activeSeatedTablesCount, color: '#3B82F6' },
    { id: 'cms', label: rmsTabLabels.cms || '6. Website & RMS CMS', icon: Palette, color: '#8B5CF6' },
    { id: 'staff_payroll', label: rmsTabLabels.staff_payroll || '7. Staff & Behavior', icon: Users, count: clockRecords.filter((c) => c.status === 'on_shift').length, color: '#F59E0B' },
    ...(isOwner
      ? [{ id: 'owner_permissions', label: rmsTabLabels.owner_permissions || '8. Owner Controls', icon: Crown, color: '#EAB308', isOwnerOnly: true }]
      : []),
  ];

  // =============================================================================
  // 1. PIN LOCK SCREEN OVERLAY
  // =============================================================================
  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#070504] text-white flex flex-col items-center justify-center p-4 select-none relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#FF5500]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full bg-[#120F0D] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative z-10 backdrop-blur-xl">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF5500] to-[#E64A00] mx-auto flex items-center justify-center text-white shadow-xl shadow-[#FF5500]/30">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="font-serif font-black text-2xl text-white">System Locked</h2>
            <p className="text-xs text-white/50">
              Enter your 4-digit staff PIN to unlock the restaurant management system.
            </p>
          </div>

          {/* Quick Staff Selector */}
          <div className="grid grid-cols-5 gap-1.5 pt-2">
            {staffDirectory.slice(0, 5).map((staff) => (
              <button
                key={staff.id}
                onClick={() => {
                  sound.playPop();
                  setSelectedStaffForPin(staff);
                  setEnteredPin(staff.pin);
                  const res = loginWithPin(staff.pin);
                  if (res.success) {
                    sound.playChime();
                    setCurrentStaff(res.staff);
                    setIsLocked(false);
                    setEnteredPin('');
                    setPinError('');
                  } else {
                    setPinError(res.message || 'Access blocked.');
                    setEnteredPin('');
                  }
                }}
                className={`p-2 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center ${
                  staff.isSuspended
                    ? 'border-red-500/40 bg-red-950/30 opacity-60'
                    : selectedStaffForPin.id === staff.id
                    ? 'border-[#FF5500] bg-[#FF5500]/15'
                    : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <img
                  src={staff.avatar}
                  alt={staff.name}
                  className="w-10 h-10 rounded-xl object-cover border border-white/10"
                />
                <span className="text-[10px] font-bold text-white mt-1.5 truncate w-full">{staff.name.split(' ')[0]}</span>
                <span className="text-[9px] text-[#FFA000] font-mono">
                  {staff.isSuspended ? 'LOCKED' : 'PIN'}
                </span>
              </button>
            ))}
          </div>

          {/* PIN Digits Display */}
          <div className="flex items-center justify-center gap-3 py-3">
            {[0, 1, 2, 3].map((idx) => {
              const filled = enteredPin.length > idx;
              return (
                <div
                  key={idx}
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-xl font-mono font-bold transition-all ${
                    filled
                      ? 'border-[#FF5500] bg-[#FF5500]/20 text-white scale-105'
                      : 'border-white/15 bg-black/40 text-white/20'
                  }`}
                >
                  {filled ? '●' : '○'}
                </div>
              );
            })}
          </div>

          {pinError && (
            <p className="text-center text-xs text-red-400 font-mono bg-red-950/40 border border-red-500/30 p-2 rounded-xl">
              {pinError}
            </p>
          )}

          {/* Keypad */}
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
              <button
                key={digit}
                onClick={() => handlePinDigit(String(digit))}
                className="h-14 rounded-2xl bg-white/[0.04] hover:bg-white/10 active:scale-95 border border-white/5 font-mono text-xl font-bold text-white transition-all cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              onClick={handleClearPin}
              className="h-14 rounded-2xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-xs font-bold text-white/50 uppercase transition-all cursor-pointer"
            >
              Clear
            </button>
            <button
              onClick={() => handlePinDigit('0')}
              className="h-14 rounded-2xl bg-white/[0.04] hover:bg-white/10 active:scale-95 border border-white/5 font-mono text-xl font-bold text-white transition-all cursor-pointer"
            >
              0
            </button>
            <button
              onClick={() => {
                sound.playPop();
                if (onNavigateHome) onNavigateHome();
              }}
              className="h-14 rounded-2xl bg-white/[0.02] hover:bg-white/5 border border-white/5 text-[10px] font-bold text-white/50 uppercase transition-all cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If opened as Standalone Rider App (?portal=rider or Rider Mode toggle)
  if (isRiderPortalStandalone) {
    return (
      <RiderPortalTab
        orders={orders}
        onUpdateStatus={handleUpdateStatus}
        currentStaff={currentStaff}
        isStandalone
        onExitStandalone={() => {
          setIsRiderPortalStandalone(false);
          if (typeof window !== 'undefined' && window.location.search.includes('portal=rider')) {
            window.history.replaceState({}, '', '/');
          }
        }}
      />
    );
  }

  // Check if current staff has permission to view current active tab
  const canAccessActiveTab = hasFeatureAccess(currentStaff, activeTab);

  // =============================================================================
  // 2. MAIN ACTIVE RMS TERMINAL VIEW
  // =============================================================================
  return (
    <div
      className="min-h-screen text-white pt-6 pb-20 select-none"
      style={{ backgroundColor: rmsCms.backgroundColor || '#070504' }}
    >
      {/* Live Owner Shift Announcement Banner */}
      {ownerSettings?.ownerAnnouncement && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
          <div className="bg-amber-500/15 border border-amber-500/40 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-amber-200 shadow-lg">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong className="text-amber-300 uppercase mr-1.5">Owner Broadcast:</strong>
                {ownerSettings.ownerAnnouncement}
              </span>
            </div>
            {ownerSettings.ownerAnnouncementAt && (
              <span className="text-[10px] font-mono text-amber-300/70 shrink-0">
                {new Date(ownerSettings.ownerAnnouncementAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TOP COMMAND BAR (STAFF INFO, LIVE STATS & QUICK ACTIONS)
      ========================================================================= */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div
          className="border border-white/10 rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-5"
          style={{ backgroundColor: rmsCms.cardBgColor || '#120F0D' }}
        >
          
          {/* Brand & Staff Profile */}
          <div className="flex items-center gap-4 w-full lg:w-auto justify-between lg:justify-start">
            <div className="flex items-center gap-3">
              {rmsCms.logoUrl ? (
                <img
                  src={rmsCms.logoUrl}
                  alt="RMS Logo"
                  className="w-12 h-12 rounded-2xl object-cover border border-white/15 shrink-0 shadow-lg"
                />
              ) : (
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0"
                  style={{ backgroundColor: rmsCms.primaryColor || '#FF5500' }}
                >
                  <UtensilsCrossed className="w-6 h-6" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif font-black text-xl text-white tracking-tight">
                    {rmsCms.portalTitle || `${websiteCMS.brandName || 'Flavoro'} RMS`}
                  </h1>
                  <span className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Live Sync
                  </span>
                </div>
                <p className="text-[11px] text-white/50">
                  {rmsCms.portalSubtitle || 'Full Restaurant Command & Subsystems Hub'}
                </p>
              </div>
            </div>

            {/* Active Staff Profile Card */}
            {currentStaff && (
              <div className="flex items-center gap-2.5 bg-black/40 border border-white/10 rounded-2xl px-3 py-1.5">
                <img
                  src={currentStaff.avatar}
                  alt={currentStaff.name}
                  className="w-8 h-8 rounded-xl object-cover border border-[#FF5500]/50"
                />
                <div className="text-left hidden sm:block">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white block leading-tight">{currentStaff.name}</span>
                    {isOwner && <Crown className="w-3 h-3 text-amber-400" />}
                  </div>
                  <span className="text-[10px] text-[#FFA000] font-mono">{currentStaff.role}</span>
                </div>
                <button
                  onClick={handleLockTerminal}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
                  title="Lock Screen (Require PIN)"
                >
                  <Lock className="w-4 h-4 text-[#FFA000]" />
                </button>
              </div>
            )}
          </div>

          {/* Shift Counters (Toggleable via RMS Portal CMS) */}
          {rmsCms.showKpiStrip !== false && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full lg:w-auto">
            <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-2.5 text-center min-w-[90px]">
              <span className="text-[9.5px] text-white/40 uppercase tracking-wider block font-semibold">Today's Sales</span>
              <span className="font-serif font-black text-lg text-[#FF5500]">
                {ownerSettings?.currencySymbol || '$'}{totalShiftRevenue.toFixed(0)}
              </span>
            </div>

            <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-2.5 text-center min-w-[90px]">
              <span className="text-[9.5px] text-white/40 uppercase tracking-wider block font-semibold">Online Orders</span>
              <span className="font-serif font-black text-lg text-emerald-400">{onlineOrdersList.length}</span>
            </div>

            <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-2.5 text-center min-w-[90px]">
              <span className="text-[9.5px] text-white/40 uppercase tracking-wider block font-semibold">Physical Orders</span>
              <span className="font-serif font-black text-lg text-[#FFA000]">{offlineOrdersList.length}</span>
            </div>

            <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-2.5 text-center min-w-[90px]">
              <span className="text-[9.5px] text-white/40 uppercase tracking-wider block font-semibold">Seated Tables</span>
              <span className="font-serif font-black text-lg text-white">{activeSeatedTablesCount} / {tablesCatalog.length}</span>
            </div>
          </div>
          )}

          {/* Top Quick Actions */}
          <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
            <button
              onClick={() => {
                sound.playPop();
                setIsPosModalOpen(true);
              }}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-[#FF5500]/25 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>+ Take In-House Order</span>
            </button>

            <button
              onClick={() => {
                sound.playPop();
                setSoundEnabled(!soundEnabled);
              }}
              className="p-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors cursor-pointer"
              title={soundEnabled ? 'Mute Kitchen Alerts' : 'Enable Kitchen Alerts'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#FFA000]" /> : <VolumeX className="w-4 h-4 text-white/40" />}
            </button>

            <a
              href={typeof window !== 'undefined' && window.location.hostname === 'localhost' ? 'http://localhost:3002/' : 'https://riderportal.com/'}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 text-xs font-bold flex items-center gap-1.5 transition-colors"
              title="Open Separate Rider Portal URL"
            >
              <Bike className="w-4 h-4" />
              <span className="hidden sm:inline">Rider Portal</span>
            </a>

            <button
              onClick={() => {
                sound.playPop();
                if (onNavigateHome) onNavigateHome();
              }}
              className="px-3 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-white/80 hover:text-white border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Open Public Customer Website"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Website</span>
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================================
          FAST ROLE SWITCHER & TESTING BAR (Toggleable via RMS Portal CMS)
      ========================================================================= */}
      {rmsCms.showRoleSwitcherBar !== false && (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5">
        <div className="bg-[#15110E] border border-[#FF5500]/30 rounded-2xl p-3 shadow-xl flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <div className="w-9 h-9 rounded-xl bg-[#FF5500]/20 border border-[#FF5500]/40 flex items-center justify-center text-[#FF5500] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider">Active Test Role:</span>
                <span className="text-xs font-bold text-white flex items-center gap-1">
                  {currentStaff?.name}
                  {isOwner && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                </span>
                <span className="text-[10px] bg-[#FF5500]/20 border border-[#FF5500]/40 text-[#FFA000] font-mono px-2 py-0.5 rounded-full font-bold">
                  {currentStaff?.role}
                </span>
                <span className="text-[10px] text-white/40 font-mono">PIN: {currentStaff?.pin}</span>
              </div>
              <p className="text-[10px] text-white/50">
                Click any staff role to instantly test its subsystem access & view permission gates:
              </p>
            </div>
          </div>

          {/* 5 Fast Role Switch Buttons */}
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto justify-start md:justify-end">
            {STAFF_PROFILES.map((st) => {
              const isSelected = currentStaff?.id === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => {
                    sound.playPop();
                    loginWithPin(st.pin);
                    setCurrentStaff(st);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#FF5500] to-[#E64A00] text-white shadow-lg shadow-[#FF5500]/40 scale-105 border border-white/30'
                      : 'bg-white/[0.04] hover:bg-white/[0.09] text-white/80 border border-white/10 hover:border-white/20'
                  }`}
                  title={`Switch to ${st.name} (${st.role}) - PIN: ${st.pin}`}
                >
                  <img src={st.avatar} alt={st.name} className="w-4 h-4 rounded-full object-cover" />
                  <span>{st.name.split(' ')[0]}</span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${isSelected ? 'bg-black/30 text-white' : 'bg-white/10 text-white/60'}`}>
                    {st.roleKey.toUpperCase()}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* =========================================================================
          THE 8 CORE RESTAURANT SUBSYSTEM TABS
      ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/[0.08] scrollbar-none">
          {SUBSYSTEM_MODULES.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const isPermitted = hasFeatureAccess(currentStaff, tab.id);

            return (
              <button
                key={tab.id}
                onClick={() => {
                  sound.playPop();
                  setActiveTab(tab.id);
                }}
                className={`px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-[#FF5500] text-white shadow-lg shadow-[#FF5500]/25'
                    : isPermitted
                    ? 'bg-white/[0.03] text-white/70 hover:text-white hover:bg-white/[0.07] border border-white/5'
                    : 'bg-white/[0.01] text-white/30 border border-white/5 opacity-60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-mono ${
                      active ? 'bg-black/30 text-white' : 'bg-white/10 text-white/80'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
                {!isPermitted && <Lock className="w-3 h-3 text-white/40 ml-1" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          PERMISSION GUARD: IF ROLE CANNOT ACCESS THIS SUBSYSTEM
      ========================================================================= */}
      {!canAccessActiveTab && (
        <main className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center shadow-xl">
            <Lock className="w-8 h-8" />
          </div>
          <h3 className="font-serif font-bold text-2xl text-white">Access Restricted</h3>
          <p className="text-xs text-white/60 max-w-md mx-auto">
            Your role (<strong className="text-white">{currentStaff?.role}</strong>) does not have permission to access this subsystem. Contact the Restaurant Owner (<strong className="text-[#FFA000]">Malik Usman</strong>) to grant access in the Owner Controls tab.
          </p>
          <button
            onClick={handleLockTerminal}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider"
          >
            Switch Staff / Enter Owner PIN
          </button>
        </main>
      )}

      {/* =========================================================================
          SUBSYSTEM 1: ONLINE ORDERS (PRO DISPATCH & 6-STAGE WORKFLOW)
      ========================================================================= */}
      {canAccessActiveTab && activeTab === 'online_orders' && (
        <OnlineOrdersTab
          orders={orders}
          setOrders={setOrders}
          onUpdateStatus={handleUpdateStatus}
          onOpenNewOrderModal={() => {
            sound.playPop();
            setOrderModalConfig({ open: true, mode: 'online_delivery', editing: null });
          }}
          onOpenEditOrderModal={(ord) => {
            sound.playPop();
            setOrderModalConfig({ open: true, mode: ord.type, editing: ord });
          }}
          onPrintReceipt={(ord) => {
            sound.playPop();
            setReceiptModalOrder(ord);
          }}
          onOpenRiderTab={() => {
            sound.playPop();
            setActiveTab('rider_dispatch');
          }}
        />
      )}

      {/* =========================================================================
          SUBSYSTEM 2: RIDER SYSTEM & DELIVERY DISPATCH PORTAL
      ========================================================================= */}
      {canAccessActiveTab && activeTab === 'rider_dispatch' && (
        <RiderPortalTab
          orders={orders}
          setOrders={setOrders}
          onUpdateStatus={handleUpdateStatus}
          currentStaff={currentStaff}
          cms={websiteCMS}
        />
      )}

      {/* =========================================================================
          SUBSYSTEM 2: PHYSICAL RESTAURANT ORDERS (DINE-IN TABLES & COUNTER TAKEAWAY)
      ========================================================================= */}
      {canAccessActiveTab && activeTab === 'offline_orders' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="bg-[#120F0D] border border-white/[0.06] rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-white">Physical Restaurant Orders (Dine-In & Counter)</h2>
                <p className="text-xs text-white/50">Track all dine-in table orders and walk-in counter takeaway separately from website delivery orders.</p>
              </div>

              <button
                onClick={() => {
                  sound.playPop();
                  setIsPosModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>+ New Physical Order</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/5">
              {/* Channel Toggle */}
              <div className="flex items-center gap-2">
                {[
                  { id: 'all', label: `All Physical (${offlineOrdersList.length})` },
                  { id: 'dine_in', label: `Dine-In Tables (${offlineOrdersList.filter((o) => o.type === 'dine_in').length})` },
                  { id: 'counter_pos', label: `Counter Takeaway (${offlineOrdersList.filter((o) => o.type === 'counter_pos').length})` },
                ].map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => {
                      sound.playPop();
                      setOfflineChannelFilter(ch.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      offlineChannelFilter === ch.id
                        ? 'bg-[#FFA000] text-black'
                        : 'bg-white/[0.04] text-white/60 hover:text-white'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>

              {/* 6-Stage Physical Status Filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: `All (${offlineOrdersList.length})` },
                  ...PHYSICAL_ORDER_STAGES.map((st) => ({
                    id: st.id,
                    label: `${st.shortLabel} (${offlineOrdersList.filter((o) => normalizePhysicalStage(o.status) === st.id).length})`,
                  })),
                  { id: 'cancelled', label: `Cancelled (${offlineOrdersList.filter((o) => o.status === 'cancelled').length})` },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      sound.playPop();
                      setOfflineStatusFilter(s.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      offlineStatusFilter === s.id ? 'bg-[#FF5500] text-white' : 'bg-white/[0.04] text-white/60 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredOfflineOrders.length === 0 ? (
            <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-12 text-center text-white/40 text-sm">
              No physical restaurant orders match this filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOfflineOrders.map((ord) => {
                const minutesAgo = Math.max(0, Math.floor((Date.now() - new Date(ord.placedAt).getTime()) / 60000));
                const physStage = normalizePhysicalStage(ord.status);
                const physIdx = PHYSICAL_ORDER_STAGES.findIndex((s) => s.id === physStage);
                const physStageObj = PHYSICAL_ORDER_STAGES[physIdx] || { label: 'Cancelled' };
                const payStatus = inferPaymentStatus(ord);

                return (
                  <div
                    key={ord.id}
                    className={`bg-[#120F0D] border rounded-3xl p-6 flex flex-col justify-between shadow-xl transition-all ${
                      physStage === 'cancelled'
                        ? 'border-red-500/20 opacity-65'
                        : physStage === 'done'
                        ? 'border-emerald-500/30'
                        : physStage === 'not_ordered'
                        ? 'border-stone-500/40'
                        : 'border-white/[0.08] hover:border-[#FFA000]/40'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-bold text-white text-sm">{ord.id}</span>
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 truncate">
                            {ord.type === 'counter_pos' ? '🛍️ Counter' : `🍽️ Table ${ord.tableNumber || '?'}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                              physStage === 'done'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35'
                                : physStage === 'served'
                                ? 'bg-teal-500/20 text-teal-300 border-teal-500/35'
                                : physStage === 'making'
                                ? 'bg-[#FF5500]/20 text-[#FFA000] border-[#FF5500]/35'
                                : physStage === 'placed'
                                ? 'bg-blue-500/20 text-blue-300 border-blue-500/35'
                                : physStage === 'ordered'
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/35'
                                : physStage === 'not_ordered'
                                ? 'bg-white/10 text-white/70 border-white/20'
                                : 'bg-red-500/20 text-red-300 border-red-500/35'
                            }`}
                          >
                            {physStageObj.label}
                          </span>
                          <span className="text-[11px] text-white/50 font-mono flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#FFA000]" />
                            {minutesAgo}m
                          </span>
                        </div>
                      </div>

                      {/* 6-Stage Physical Progress Bar */}
                      {physStage !== 'cancelled' && (
                        <div className="space-y-1.5">
                          <div className="grid grid-cols-6 gap-1">
                            {PHYSICAL_ORDER_STAGES.map((st, idx) => {
                              const active = physIdx >= idx;
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => handleUpdateStatus(ord.id, st.id)}
                                  title={`Set status: ${st.label}`}
                                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                    physStage === st.id && physStage !== 'done'
                                      ? 'bg-[#FFA000] animate-pulse'
                                      : active
                                      ? 'bg-emerald-500'
                                      : 'bg-white/10 hover:bg-white/25'
                                  }`}
                                />
                              );
                            })}
                          </div>
                          <div className="flex justify-between text-[8px] font-mono text-white/40 uppercase">
                            <span>Not Ord</span>
                            <span>Ordered</span>
                            <span>Placed</span>
                            <span>Making</span>
                            <span>Served</span>
                            <span>Done</span>
                          </div>
                        </div>
                      )}

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-white text-base leading-tight">{ord.customerName}</h4>
                          <select
                            value={physStage}
                            onChange={(e) => handleUpdateStatus(ord.id, e.target.value)}
                            className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-[10px] font-bold text-[#FFA000] outline-none cursor-pointer"
                            title="Change Physical Status"
                          >
                            {PHYSICAL_ORDER_STAGES.map((st) => (
                              <option key={st.id} value={st.id} className="bg-[#120F0D] text-white">
                                {st.label}
                              </option>
                            ))}
                            <option value="cancelled" className="bg-[#120F0D] text-red-400">Cancelled</option>
                          </select>
                        </div>
                        {ord.serverName && <p className="text-[11px] text-white/50 pt-0.5">Server: {ord.serverName}</p>}
                        {ord.notes && <p className="text-xs text-amber-300 font-mono pt-1">🗣️ {ord.notes}</p>}
                      </div>

                      <div className="bg-black/40 rounded-2xl p-3 space-y-2 border border-white/5">
                        <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Ordered Food:</p>
                        {(ord.items || []).length === 0 ? (
                          <p className="text-xs text-white/45 italic">Guest seated — no food ordered yet.</p>
                        ) : (
                          ord.items.map((item, idx) => (
                            <div key={idx} className="flex items-start justify-between text-xs">
                              <div>
                                <span className="font-bold text-[#FFA000] mr-1.5">{item.qty}x</span>
                                <span className="text-white/90">{item.name}</span>
                              </div>
                              <span className="font-mono text-white/80 font-semibold">${(item.price * item.qty).toFixed(0)}</span>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Payment Option, Payment Status & Total */}
                      <div className="bg-black/30 border border-white/5 rounded-2xl p-3 space-y-2">
                        <div className="grid grid-cols-2 gap-1.5">
                          <select
                            value={ord.paymentMethod || 'Cash'}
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
                            value={payStatus}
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
                            className={`bg-black/60 border rounded-lg px-2 py-1 text-[11px] font-bold outline-none ${
                              payStatus === 'paid'
                                ? 'border-emerald-500/40 text-emerald-300'
                                : payStatus === 'partial'
                                ? 'border-amber-500/40 text-amber-300'
                                : 'border-white/15 text-amber-200'
                            }`}
                            title="Payment Status"
                          >
                            {PAYMENT_STATUS_OPTIONS.map((ps) => (
                              <option key={ps.id} value={ps.id} className="bg-[#120F0D] text-white">
                                {ps.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Mini Bill Breakdown & Charges Summary */}
                        {(ord.taxAmount > 0 || ord.serviceChargeAmount > 0 || (ord.extraCharges || []).length > 0 || ord.discount > 0) && (
                          <div className="text-[10px] font-mono text-white/55 space-y-0.5 pt-1 border-t border-white/5">
                            <div className="flex justify-between">
                              <span>Sub: {ownerSettings?.currencySymbol || '$'}{Number(ord.subtotal ?? ord.total ?? 0).toFixed(2)}</span>
                              {ord.discount > 0 && <span className="text-emerald-400">Disc: -{ownerSettings?.currencySymbol || '$'}{Number(ord.discount).toFixed(2)}</span>}
                            </div>
                            <div className="flex flex-wrap gap-x-2 text-amber-300/80">
                              {ord.taxAmount > 0 && <span>GST: +{ownerSettings?.currencySymbol || '$'}{Number(ord.taxAmount).toFixed(2)}</span>}
                              {ord.serviceChargeAmount > 0 && <span>Svc: +{ownerSettings?.currencySymbol || '$'}{Number(ord.serviceChargeAmount).toFixed(2)}</span>}
                              {(ord.extraCharges || []).map((c) => (
                                <span key={c.id}>{c.label}: +{ownerSettings?.currencySymbol || '$'}{Number(c.amount ?? c.value ?? 0).toFixed(2)}</span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between text-xs pt-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              payStatus === 'paid'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : payStatus === 'partial'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-white/10 text-white/60'
                            }`}
                          >
                            {payStatus}
                          </span>
                          <span className="font-serif font-black text-xl text-[#FFA000]">
                            {ownerSettings?.currencySymbol || '$'}{Number(ord.total).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
                      {physStage === 'not_ordered' && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'ordered')}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider cursor-pointer"
                        >
                          Mark Ordered ➔
                        </button>
                      )}

                      {physStage === 'ordered' && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(ord.id, 'placed')}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
                          >
                            Place to Kitchen ➔
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(ord.id, 'cancelled')}
                            className="p-2.5 rounded-xl bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/30 transition-colors cursor-pointer"
                            title="Cancel Order"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      {physStage === 'placed' && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'making')}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-[#FFA000] hover:bg-[#FFB300] text-black font-bold text-xs uppercase tracking-wider cursor-pointer"
                        >
                          Start Making ➔
                        </button>
                      )}

                      {physStage === 'making' && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'served')}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-black font-bold text-xs uppercase tracking-wider cursor-pointer"
                        >
                          {ord.type === 'counter_pos' ? 'Hand to Guest (Served)' : 'Mark Served ➔'}
                        </button>
                      )}

                      {physStage === 'served' && (
                        <button
                          onClick={() => {
                            if (payStatus !== 'paid') {
                              setReceiptModalOrder(ord);
                            } else {
                              handleUpdateStatus(ord.id, 'done');
                            }
                          }}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#FF5500] to-emerald-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
                        >
                          {payStatus === 'paid' ? 'Mark Done ✓' : 'Collect Bill & Done ✓'}
                        </button>
                      )}

                      {physStage === 'done' && (
                        <span className="flex-1 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-center text-xs font-semibold font-mono">
                          Done & Closed ✓
                        </span>
                      )}

                      {physStage === 'cancelled' && (
                        <span className="flex-1 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-center text-xs font-semibold font-mono">
                          Cancelled
                        </span>
                      )}

                      <button
                        onClick={() => {
                          sound.playPop();
                          setOrderModalConfig({ open: true, mode: ord.type, editing: ord });
                        }}
                        className="p-2.5 rounded-xl bg-white/[0.05] hover:bg-[#FFA000]/20 text-white/70 hover:text-[#FFA000] border border-white/5 transition-colors cursor-pointer"
                        title="Edit Order"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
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
                        onClick={() => {
                          sound.playPop();
                          setReceiptModalOrder(ord);
                        }}
                        className="px-3 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        title="Open Complete Billing & Print Invoice"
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
        </main>
      )}

      {/* =========================================================================
          SUBSYSTEM 3: TABLES & BOOKINGS MANAGER
      ========================================================================= */}
      {canAccessActiveTab && activeTab === 'tables' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-2xl text-white">Restaurant Floorplan ({tablesCatalog.length} Tables)</h3>
                <p className="text-xs text-white/50">Click any table to change status, edit seats/zone, or take an order.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Available / Free</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#FF5500]" /> Seated / Dining</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#FFA000]" /> Reserved</span>
                <button
                  onClick={() => {
                    sound.playPop();
                    setTableModalConfig({ open: true, editing: null });
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#FF5500] hover:bg-[#FFA000] text-white font-bold text-xs uppercase flex items-center gap-1 cursor-pointer shadow"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Table</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['all', ...Array.from(new Set(tablesCatalog.map((t) => t.zone).filter(Boolean)))].map((zn) => (
                <button
                  key={zn}
                  type="button"
                  onClick={() => {
                    sound.playPop();
                    setTableZoneFilter(zn);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer transition ${
                    tableZoneFilter === zn ? 'bg-[#FF5500] text-white' : 'bg-white/[0.04] text-white/60 hover:text-white'
                  }`}
                >
                  {zn === 'all' ? `All Zones (${tablesCatalog.length})` : zn}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {tablesCatalog
                .filter((t) => tableZoneFilter === 'all' || t.zone === tableZoneFilter)
                .map((t) => {
                const override = tablesState[t.id];
                const seatedRes = reservations.find((r) => r.tableNumber === t.id && r.status === 'seated');
                const reservedRes = reservations.find((r) => r.tableNumber === t.id && r.status === 'confirmed');

                let status = 'free';
                if (override?.status) {
                  status = override.status;
                } else if (seatedRes) {
                  status = 'seated';
                } else if (reservedRes) {
                  status = 'reserved';
                }

                return (
                  <motion.div
                    key={t.id}
                    whileHover={{ scale: 1.03 }}
                    onClick={() => {
                      sound.playPop();
                      setSelectedTableDetails({ ...t, overrideStatus: status, seatedRes, reservedRes });
                    }}
                    className={`rounded-2xl p-4 border flex flex-col justify-between min-h-[140px] cursor-pointer transition-all shadow-lg ${
                      status === 'seated'
                        ? 'bg-[#1E110A] border-[#FF5500] text-white shadow-[#FF5500]/15'
                        : status === 'reserved'
                        ? 'bg-[#18130B] border-[#FFA000] text-white shadow-[#FFA000]/15'
                        : 'bg-black/40 border-white/10 hover:border-emerald-500/50 text-white/90'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-sm">{t.name}</span>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-white/50">{t.seats}p</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              sound.playPop();
                              setTableModalConfig({ open: true, editing: t });
                            }}
                            className="p-1 rounded-lg bg-white/5 hover:bg-white/20 text-white/60 hover:text-white cursor-pointer"
                            title="Edit Table"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <span className="text-[10px] text-white/40 block mt-0.5">{t.zone}</span>
                    </div>

                    <div className="pt-2 border-t border-white/5">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider block ${
                          status === 'seated'
                            ? 'text-[#FF5500]'
                            : status === 'reserved'
                            ? 'text-[#FFA000]'
                            : 'text-emerald-400'
                        }`}
                      >
                        {status === 'seated'
                          ? '● Seated / Dining'
                          : status === 'reserved'
                          ? '● Reserved'
                          : '○ Available / Free'}
                      </span>
                      {seatedRes && <span className="text-[9px] text-white/60 truncate block">{seatedRes.guestName}</span>}
                      {reservedRes && <span className="text-[9px] text-white/60 truncate block">{reservedRes.guestName} • {reservedRes.time}</span>}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-xl text-white">Table Bookings (Website & Phone)</h3>
                <p className="text-xs text-white/50">Filter by date or status, reassign tables inline, call guests, or add/edit/delete bookings.</p>
              </div>
              <button
                onClick={() => {
                  sound.playPop();
                  setBookingModalConfig({ open: true, editing: null });
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Booking</span>
              </button>
            </div>

            {/* Bookings Filters & Search */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: `All (${reservations.length})` },
                  { id: 'confirmed', label: `Confirmed (${reservations.filter((r) => r.status === 'confirmed').length})` },
                  { id: 'seated', label: `Seated (${reservations.filter((r) => r.status === 'seated').length})` },
                  { id: 'completed', label: `Completed (${reservations.filter((r) => r.status === 'completed').length})` },
                  { id: 'cancelled', label: `Cancelled (${reservations.filter((r) => r.status === 'cancelled').length})` },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      sound.playPop();
                      setBookingStatusFilter(s.id);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                      bookingStatusFilter === s.id ? 'bg-[#FF5500] text-white' : 'bg-white/[0.04] text-white/60 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={bookingDateFilter}
                  onChange={(e) => setBookingDateFilter(e.target.value)}
                  className="bg-black/60 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  <option value="all">All Dates</option>
                  <option value="today">Today Only</option>
                  <option value="upcoming">Upcoming</option>
                </select>
                <div className="relative w-56">
                  <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search guest, #ID, phone..."
                    className="w-full bg-black/60 border border-white/15 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white outline-none focus:border-[#FF5500]"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-white/80">
                <thead className="bg-white/[0.04] text-white/50 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">Ref ID & Occasion</th>
                    <th className="p-3">Guest & Contact</th>
                    <th className="p-3">Date & Slot</th>
                    <th className="p-3">Guests & Requests</th>
                    <th className="p-3">Assigned Table</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions (Seat / Edit / Delete)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {reservations
                    .filter((r) => {
                      const todayStr = new Date().toISOString().split('T')[0];
                      if (bookingStatusFilter !== 'all' && r.status !== bookingStatusFilter) return false;
                      if (bookingDateFilter === 'today' && r.date !== todayStr) return false;
                      if (bookingDateFilter === 'upcoming' && (r.date || '') < todayStr) return false;
                      if (bookingSearch.trim()) {
                        const q = bookingSearch.toLowerCase();
                        return (
                          (r.id || '').toLowerCase().includes(q) ||
                          (r.guestName || '').toLowerCase().includes(q) ||
                          (r.phone || '').toLowerCase().includes(q)
                        );
                      }
                      return true;
                    })
                    .map((r) => (
                    <tr key={r.id} className="hover:bg-white/[0.02]">
                      <td className="p-3">
                        <span className="font-mono font-bold text-white block">{r.id}</span>
                        {r.occasion && (
                          <span className="text-[10px] text-[#FFA000] font-semibold block">{r.occasion}</span>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="font-semibold text-white block">{r.guestName}</span>
                        {r.phone && (
                          <a href={`tel:${r.phone.replace(/\s+/g, '')}`} className="text-[10px] font-mono text-emerald-400 hover:underline">
                            📞 {r.phone}
                          </a>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="font-mono text-[#FFA000] font-bold block">{r.time}</span>
                        <span className="text-[10px] text-white/50">{r.date} • {r.duration || '1.5 Hrs'}</span>
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-white block">{r.partySize} Guests</span>
                        {r.specialRequest && (
                          <span className="text-[10px] text-white/55 block max-w-[180px] truncate" title={r.specialRequest}>
                            📝 {r.specialRequest}
                          </span>
                        )}
                        {Number(r.advanceDeposit || 0) > 0 && (
                          <span className="text-[10px] text-emerald-400 font-mono block">Deposit: ${Number(r.advanceDeposit).toFixed(0)}</span>
                        )}
                      </td>
                      <td className="p-3">
                        <select
                          value={r.tableNumber || 1}
                          onChange={(e) => {
                            const tblId = Number(e.target.value);
                            const tblObj = tablesCatalog.find((t) => Number(t.id) === tblId);
                            sound.playPop();
                            setReservations(
                              editReservation(r.id, {
                                tableNumber: tblId,
                                zone: tblObj?.zone || r.zone,
                              })
                            );
                          }}
                          className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white"
                        >
                          {tablesCatalog.map((t) => (
                            <option key={t.id} value={t.id} className="bg-[#120F0D]">
                              {t.name} ({t.seats}p • {t.zone})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            r.status === 'seated'
                              ? 'bg-[#FF5500]/20 text-[#FF5500]'
                              : r.status === 'confirmed'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : r.status === 'cancelled'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-white/10 text-white/50'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {r.status === 'confirmed' && (
                            <button
                              onClick={() => {
                                sound.playPop();
                                updateReservationStatus(r.id, 'seated');
                                setTableOverrideStatus(r.tableNumber, 'seated', { guestName: r.guestName });
                                refreshAllData();
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#FF5500] hover:bg-[#E64A00] text-white font-bold text-[10px] uppercase cursor-pointer"
                            >
                              Seat Guest
                            </button>
                          )}
                          {r.status === 'seated' && (
                            <button
                              onClick={() => {
                                sound.playPop();
                                updateReservationStatus(r.id, 'completed');
                                setTableOverrideStatus(r.tableNumber, 'free');
                                refreshAllData();
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-[10px] uppercase cursor-pointer"
                            >
                              Vacate
                            </button>
                          )}
                          <button
                            onClick={() => {
                              sound.playPop();
                              setBookingModalConfig({ open: true, editing: r });
                            }}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-[#FFA000]/20 text-white/70 hover:text-[#FFA000] cursor-pointer"
                            title="Edit Booking"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {hasFeatureAccess(currentStaff, 'can_delete_reservations') && (
                          <button
                            onClick={() => {
                              sound.playPop();
                              setReservations(deleteReservation(r.id));
                              appendAuditLog({
                                actor: currentStaff?.name || 'Staff',
                                role: currentStaff?.role || 'Staff',
                                category: 'orders',
                                action: `Deleted Reservation ${r.id}`,
                                detail: `Removed booking for ${r.guestName || 'Guest'}.`,
                              });
                            }}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/70 hover:text-red-400 cursor-pointer"
                            title="Delete Booking"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      )}

      {/* =========================================================================
          SUBSYSTEM 4: COMPLETE WEBSITE CMS (EVERY PAGE & SECTION)
      ========================================================================= */}
      {canAccessActiveTab && activeTab === 'cms' && (
        <WebsiteCmsEditor
          websiteCMS={websiteCMS}
          setWebsiteCMSState={setWebsiteCMSState}
          onSaveCMS={handleSaveCMS}
          isCmsSaved={isCmsSaved}
          inventory={inventory}
          setInventory={setInventory}
        />
      )}

      {/* =========================================================================
          SUBSYSTEM 1: COMPLETE SYSTEM DASHBOARD (ORDERS, REVENUE, MARGIN & PROFIT)
      ========================================================================= */}
      {canAccessActiveTab && activeTab === 'sales_money' && (
        <SalesDashboardTab
          orders={orders}
          setOrders={setOrders}
          onUpdateOrderStatus={handleUpdateStatus}
          onOpenAddOnlineOrder={() => {
            sound.playPop();
            setOrderModalConfig({ open: true, mode: 'online_delivery', editing: null });
          }}
          onOpenAddPhysicalOrder={() => {
            sound.playPop();
            setIsPosModalOpen(true);
          }}
          onOpenEditOrder={(ord) => {
            sound.playPop();
            setOrderModalConfig({ open: true, mode: ord.type, editing: ord });
          }}
          onPrintOrderReceipt={(ord) => {
            sound.playPop();
            setReceiptModalOrder(ord);
          }}
          reservations={reservations}
          setReservations={setReservations}
          onUpdateReservationStatus={(resId, st) => {
            sound.playPop();
            setReservations(updateReservationStatus(resId, st));
          }}
          onOpenAddBooking={() => {
            sound.playPop();
            setBookingModalConfig({ open: true, editing: null });
          }}
          onOpenEditBooking={(res) => {
            sound.playPop();
            setBookingModalConfig({ open: true, editing: res });
          }}
          expenses={expenses}
          setExpensesState={setExpensesState}
          cashDrawer={cashDrawer}
          setCashDrawerState={setCashDrawerState}
          staffPayroll={staffPayroll}
          onCloseRegister={handleCloseRegister}
          onOpenExpenseModal={() => setIsExpenseModalOpen(true)}
        />
      )}

      {/* =========================================================================
          SUBSYSTEM 6: STAFF ATTENDANCE, WORK TIME, SALARY & SERVER BEHAVIOR
      ========================================================================= */}
      {canAccessActiveTab && activeTab === 'staff_payroll' && (
        <StaffManagementTab
          currentStaff={currentStaff}
          clockRecords={clockRecords}
          setClockRecords={setClockRecords}
          staffPayroll={staffPayroll}
          setStaffPayrollState={setStaffPayrollState}
        />
      )}

      {/* =========================================================================
          SUBSYSTEM 7: OWNER CONTROL CENTER (EXCLUSIVE TO OWNER)
      ========================================================================= */}
      {isOwner && activeTab === 'owner_permissions' && (
        <OwnerControlsTab
          currentStaff={currentStaff}
          rolePermissions={rolePermissions}
          onTogglePermission={handleTogglePermission}
          setRolePermissionsState={setRolePermissionsState}
          ownerSettings={ownerSettings}
          setOwnerSettingsState={setOwnerSettingsState}
          auditLogs={auditLogs}
          setAuditLogsState={setAuditLogsState}
          orders={orders}
          inventory={inventory}
          setInventory={setInventory}
          rawIngredients={rawIngredients}
          setRawIngredients={setRawIngredients}
          onRefreshAll={refreshAllData}
        />
      )}

      {/* =========================================================================
          MODAL: PHYSICAL RESTAURANT ORDER REGISTER (+ DINE-IN / COUNTER)
      ========================================================================= */}
      <AnimatePresence>
        {isPosModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#120F0D] border border-white/10 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col justify-between overflow-hidden shadow-2xl"
            >
              <div className="p-5 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-bold text-xl text-white">New Physical Restaurant Order</h3>
                  <p className="text-xs text-white/50">Log Dine-In or Counter Takeaway order so the waiter can call it out to the chef verbally.</p>
                </div>
                <button
                  onClick={() => setIsPosModalOpen(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4 overflow-y-auto">
                {/* Order Type & Table / Counter Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Order Type</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPosOrderType('dine_in')}
                        className={`py-2 px-2 rounded-xl text-xs font-bold cursor-pointer border ${
                          posOrderType === 'dine_in'
                            ? 'bg-[#FF5500] border-[#FF5500] text-white'
                            : 'bg-black/40 border-white/10 text-white/60'
                        }`}
                      >
                        Dine-In
                      </button>
                      <button
                        type="button"
                        onClick={() => setPosOrderType('counter_pos')}
                        className={`py-2 px-2 rounded-xl text-xs font-bold cursor-pointer border ${
                          posOrderType === 'counter_pos'
                            ? 'bg-[#FFA000] border-[#FFA000] text-black'
                            : 'bg-black/40 border-white/10 text-white/60'
                        }`}
                      >
                        Takeaway
                      </button>
                    </div>
                  </div>

                  {posOrderType === 'dine_in' ? (
                    <div>
                      <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Table Number</label>
                      <select
                        value={selectedTableForPos}
                        onChange={(e) => setSelectedTableForPos(e.target.value)}
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF5500]"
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
                      <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Customer Name</label>
                      <input
                        type="text"
                        value={posGuestName}
                        onChange={(e) => setPosGuestName(e.target.value)}
                        placeholder="e.g. Bilal Ahmed"
                        className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF5500]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Waiter / Server</label>
                    <select
                      value={posServerName}
                      onChange={(e) => setPosServerName(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF5500]"
                    >
                      {STAFF_PROFILES.map((s) => (
                        <option key={s.id} value={s.name} className="bg-[#120F0D] text-white">
                          {s.name} ({s.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Initial Order Status</label>
                    <select
                      value={posOrderStatus}
                      onChange={(e) => setPosOrderStatus(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-[#FFA000] focus:outline-none focus:border-[#FF5500]"
                    >
                      {PHYSICAL_ORDER_STAGES.slice(0, 4).map((st) => (
                        <option key={st.id} value={st.id} className="bg-[#120F0D] text-white">
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Payment Method</label>
                    <select
                      value={posPaymentMethod}
                      onChange={(e) => setPosPaymentMethod(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF5500]"
                    >
                      {PAYMENT_METHOD_OPTIONS.map((pm) => (
                        <option key={pm} value={pm} className="bg-[#120F0D] text-white">{pm}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">Payment Status</label>
                    <select
                      value={posPaymentStatus}
                      onChange={(e) => setPosPaymentStatus(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-emerald-300 focus:outline-none focus:border-[#FF5500]"
                    >
                      {PAYMENT_STATUS_OPTIONS.map((ps) => (
                        <option key={ps.id} value={ps.id} className="bg-[#120F0D] text-white">{ps.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Menu Picker */}
                <div>
                  <label className="text-[10px] text-white/50 uppercase font-bold block mb-2">Tap Dishes to Add:</label>
                  <div className="max-h-[28vh] overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5 pr-1">
                    {MENU_ITEMS.slice(0, 18).map((dish) => (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => handleAddPosItem(dish)}
                        className="p-2.5 bg-black/40 hover:bg-[#FF5500]/15 border border-white/5 hover:border-[#FF5500]/40 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between gap-2"
                      >
                        <span className="font-bold text-xs text-white line-clamp-1">{dish.name}</span>
                        <span className="font-mono text-xs text-[#FFA000] font-semibold shrink-0">${dish.price}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Cart & Verbal Kitchen Note */}
                {posSelectedItems.length > 0 && (
                  <div className="bg-black/40 border border-white/10 rounded-2xl p-3 space-y-2 max-h-32 overflow-y-auto">
                    {posSelectedItems.map((it) => (
                      <div key={it.id} className="flex items-center justify-between text-xs">
                        <span className="text-white font-semibold">{it.name}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdatePosItemQty(it.id, -1)}
                            className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold text-[#FFA000] w-5 text-center">{it.qty}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdatePosItemQty(it.id, 1)}
                            className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
                          >
                            +
                          </button>
                          <span className="font-mono text-white/70 w-12 text-right">${(it.price * it.qty).toFixed(0)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Complete Bill, GST, Service & Custom Extra Charges System */}
                <OrderBillBuilder
                  bill={posBill}
                  orderType={posOrderType}
                  discountType={posDiscountType}
                  setDiscountType={setPosDiscountType}
                  discountValue={posDiscountValue}
                  setDiscountValue={setPosDiscountValue}
                  taxEnabled={posTaxEnabled}
                  setTaxEnabled={setPosTaxEnabled}
                  taxRate={posTaxRate}
                  setTaxRate={setPosTaxRate}
                  serviceChargeEnabled={posServiceEnabled}
                  setServiceChargeEnabled={setPosServiceEnabled}
                  serviceChargeRate={posServiceRate}
                  setServiceChargeRate={setPosServiceRate}
                  deliveryFee={0}
                  setDeliveryFee={() => {}}
                  extraCharges={posExtraCharges}
                  setExtraCharges={setPosExtraCharges}
                  chargeTemplates={ownerSettings?.chargeTemplates || DEFAULT_CHARGE_TEMPLATES}
                  currency={ownerSettings?.currencySymbol || '$'}
                  isOwner={isOwner}
                  maxDiscountPct={Number(ownerSettings?.maxStaffDiscountPct ?? 10)}
                  compact
                />

                <div>
                  <label className="text-[10px] text-white/50 uppercase font-bold block mb-1">
                    Note for Waiter to Tell Chef Verbally (Optional):
                  </label>
                  <input
                    type="text"
                    value={posNotes}
                    onChange={(e) => setPosNotes(e.target.value)}
                    placeholder="e.g. Less spicy, extra garlic naan, serve starter first..."
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF5500]"
                  />
                </div>
              </div>

              <div className="p-5 bg-black/50 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Selected Items ({posSelectedItems.reduce((s, i) => s + i.qty, 0)}) • Grand Bill:</span>
                  <span className="font-serif font-black text-xl text-[#FFA000]">
                    {ownerSettings?.currencySymbol || '$'}{posBill.grandTotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPosModalOpen(false)}
                    className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handlePosSubmit}
                    disabled={posSelectedItems.length === 0 && posOrderStatus !== 'not_ordered'}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase disabled:opacity-40 cursor-pointer shadow-lg shadow-[#FF5500]/25"
                  >
                    {posOrderStatus === 'not_ordered' ? 'Open Table Tab (Not Ordered Yet)' : 'Save Physical Order ➔'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          MODAL: TABLE OPERATIONS DRAWER
      ========================================================================= */}
      <AnimatePresence>
        {selectedTableDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#120F0D] border border-white/10 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative"
            >
              <button
                onClick={() => setSelectedTableDetails(null)}
                className="absolute top-4 right-4 text-white/50 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <h3 className="font-serif font-bold text-2xl text-white">
                  {selectedTableDetails.name} ({selectedTableDetails.seats} Seats)
                </h3>
                <p className="text-xs text-white/50">{selectedTableDetails.zone} • {selectedTableDetails.position}</p>
              </div>

              <div className="space-y-2">
                <span className="text-xs text-white/60 font-semibold">Change Table Status:</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'free', label: '○ Available / Free', color: 'bg-emerald-500/20 text-emerald-400' },
                    { id: 'seated', label: '● Seated / Dining', color: 'bg-[#FF5500]/20 text-[#FF5500]' },
                    { id: 'reserved', label: '● Reserved', color: 'bg-[#FFA000]/20 text-[#FFA000]' },
                  ].map((st) => (
                    <button
                      key={st.id}
                      onClick={() => handleSetTableStatus(selectedTableDetails.id, st.id)}
                      className={`p-2.5 rounded-xl text-xs font-bold border border-white/5 transition-all cursor-pointer ${st.color} ${
                        selectedTableDetails.overrideStatus === st.id ? 'ring-2 ring-white/50' : ''
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/10">
                <button
                  onClick={() => {
                    setSelectedTableForPos(selectedTableDetails.id);
                    setSelectedTableDetails(null);
                    setIsPosModalOpen(true);
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>+ Take Order for this Table</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      const target = selectedTableDetails;
                      setSelectedTableDetails(null);
                      setTableModalConfig({ open: true, editing: target });
                    }}
                    className="py-2.5 rounded-xl bg-white/[0.06] hover:bg-[#FFA000]/20 text-white hover:text-[#FFA000] font-bold text-xs uppercase cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Table</span>
                  </button>
                  <button
                    onClick={() => {
                      handleSetTableStatus(selectedTableDetails.id, 'free');
                      setSelectedTableDetails(null);
                    }}
                    className="py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-white font-bold text-xs uppercase cursor-pointer"
                  >
                    Reset Table
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          MODAL: ADD EXPENSE MODAL
      ========================================================================= */}
      <AnimatePresence>
        {isExpenseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#120F0D] border border-white/10 rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl relative"
            >
              <button
                onClick={() => setIsExpenseModalOpen(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <h3 className="font-serif font-bold text-xl text-white">Record Daily Expense</h3>
                <p className="text-xs text-white/50">Track cash payouts and operational costs.</p>
              </div>

              <form onSubmit={handleAddExpenseSubmit} className="space-y-4">
                <div>
                  <label className="text-xs text-white/70 block mb-1">Expense Title:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fresh Dairy Delivery"
                    value={newExpenseTitle}
                    onChange={(e) => setNewExpenseTitle(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-xs text-white outline-none focus:border-[#FF5500]"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/70 block mb-1">Amount ($):</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={newExpenseAmount}
                    onChange={(e) => setNewExpenseAmount(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-xs text-white outline-none focus:border-[#FF5500]"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/70 block mb-1">Category:</label>
                  <select
                    value={newExpenseCategory}
                    onChange={(e) => setNewExpenseCategory(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-xs text-white outline-none focus:border-[#FF5500]"
                  >
                    <option value="Food & Ingredients">Food & Ingredients</option>
                    <option value="Kitchen Fuel">Kitchen Fuel & Wood</option>
                    <option value="Utilities">Utilities & Electricity</option>
                    <option value="Packaging">Takeaway Packaging</option>
                    <option value="Maintenance">Maintenance & Repair</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow"
                >
                  Save Expense Outflow
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          MODAL: END-OF-DAY Z-REPORT RECEIPT
      ========================================================================= */}
      <AnimatePresence>
        {zReportModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white text-stone-900 rounded-3xl p-6 sm:p-8 max-w-sm w-full font-mono text-xs shadow-2xl relative"
            >
              <button
                onClick={() => setZReportModalData(null)}
                className="absolute top-4 right-4 text-stone-400 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center space-y-1 pb-4 border-b border-stone-200">
                <h4 className="font-serif font-black text-xl tracking-wider">{websiteCMS.brandName || 'FLAVORO'}</h4>
                <p className="text-[10px] text-stone-500">End-of-Day Financial Z-Report</p>
                <p className="text-[10px] font-bold text-stone-800 pt-1">
                  REPORT #{zReportModalData.reportId}
                </p>
                <p className="text-[9px] text-stone-500">{new Date(zReportModalData.generatedAt).toLocaleString()}</p>
              </div>

              <div className="py-3 border-b border-stone-200 space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span>Manager / Owner:</span>
                  <span className="font-bold">{zReportModalData.managerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Register:</span>
                  <span>{zReportModalData.drawerId}</span>
                </div>
                <div className="flex justify-between">
                  <span>Starting Float:</span>
                  <span>${zReportModalData.startingFloat.toFixed(2)}</span>
                </div>
              </div>

              <div className="py-3 border-b border-stone-200 space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span>Cash Sales:</span>
                  <span>${zReportModalData.cashSales.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Card Sales:</span>
                  <span>${zReportModalData.cardSales.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-stone-900">
                  <span>Gross Sales:</span>
                  <span>${zReportModalData.grossSales.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>Tax ({ownerSettings?.taxRate ?? 16}% GST):</span>
                  <span>${zReportModalData.taxCollected.toFixed(2)}</span>
                </div>
              </div>

              <div className="pt-3 pb-4 space-y-1.5 text-[11px]">
                <div className="flex justify-between font-bold text-sm">
                  <span>Expected Cash:</span>
                  <span>${zReportModalData.expectedCash.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Counted Cash:</span>
                  <span>${zReportModalData.countedCash.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  sound.playChime();
                  window.print();
                }}
                className="w-full py-2.5 rounded-xl bg-black text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Shift Z-Report</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          MODAL: COMPLETE BILLING & THERMAL INVOICE MODAL
      ========================================================================= */}
      {receiptModalOrder && (
        <BillingModal
          order={receiptModalOrder}
          onClose={() => setReceiptModalOrder(null)}
          websiteCMS={websiteCMS}
          ownerSettings={ownerSettings}
          currentStaff={currentStaff}
          customDishes={websiteCMS?.pages?.menuPage?.customDishes || []}
          onBillSaved={(updatedList) => {
            setOrders(updatedList);
            setCashDrawerState(getCashDrawer());
            const latest = updatedList.find((o) => o.id === receiptModalOrder.id);
            if (latest) setReceiptModalOrder(latest);
          }}
        />
      )}

      {/* =========================================================================
          UNIFIED CRUD MODALS (ADD / EDIT ORDERS, BOOKINGS & TABLES)
      ========================================================================= */}
      <OrderEditorModal
        isOpen={orderModalConfig.open}
        onClose={() => setOrderModalConfig({ open: false, mode: 'online_delivery', editing: null })}
        initialMode={orderModalConfig.mode}
        editingOrder={orderModalConfig.editing}
        tablesCatalog={tablesCatalog}
        customDishes={websiteCMS?.pages?.menuPage?.customDishes || []}
        currentStaff={currentStaff}
        onSaveOrder={(orderPayload) => {
          if (orderModalConfig.editing) {
            setOrders(editOrder(orderPayload.id, orderPayload));
          } else {
            saveOrder(orderPayload);
            if (orderPayload.type === 'dine_in' && orderPayload.tableNumber) {
              setTableOverrideStatus(orderPayload.tableNumber, 'seated', {
                guestName: orderPayload.customerName,
                seatedAt: new Date().toISOString(),
              });
            }
            refreshAllData();
          }
        }}
      />

      <BookingEditorModal
        isOpen={bookingModalConfig.open}
        onClose={() => setBookingModalConfig({ open: false, editing: null })}
        editingBooking={bookingModalConfig.editing}
        tablesCatalog={tablesCatalog}
        existingReservations={reservations}
        onSaveBooking={(resPayload) => {
          if (bookingModalConfig.editing) {
            setReservations(editReservation(resPayload.id, resPayload));
          } else {
            saveReservation(resPayload);
            refreshAllData();
          }
        }}
      />

      <TableEditorModal
        isOpen={tableModalConfig.open}
        onClose={() => setTableModalConfig({ open: false, editing: null })}
        editingTable={tableModalConfig.editing}
        onSaveTable={(tblPayload) => {
          if (tableModalConfig.editing) {
            setTablesCatalog(editTable(tblPayload.id, tblPayload));
          } else {
            setTablesCatalog(addTable(tblPayload));
          }
        }}
        onDeleteTable={(tableId) => {
          setTablesCatalog(deleteTable(tableId));
        }}
      />

    </div>
  );
}
