/**
 * Flavoro Unified Restaurant Management System (RMS) Enterprise Data Store
 * Connects the public website (online orders, bookings, reviews) with
 * the physical restaurant operations (in-house POS, walk-ins, multi-station KDS).
 * 
 * Includes:
 * - Real-time Cross-Tab & Cross-Host BroadcastChannel + LocalStorage Synchrony
 * - 4-Digit Staff Role-Based PIN Authentication
 * - Multi-Station Kitchen Display System (Hearth, Grill, Pasta, Bar, Expo)
 * - Real-Time Recipe Bill of Materials (BOM) Ingredient Depletion
 * - Table Turnover & Floorplan Matrix (Free, Seated, Reserved, Check Dropped, Bussing)
 * - Staff Timeclock & Shift Tracking
 * - Cash Drawer Reconciliation & Daily Z-Report Generator
 */

const STORAGE_KEYS = {
  ORDERS: 'flavoro_rms_orders_v3',
  RESERVATIONS: 'flavoro_rms_reservations_v3',
  INVENTORY: 'flavoro_rms_inventory_v3',
  RAW_INGREDIENTS: 'flavoro_rms_raw_ingredients_v3',
  REVIEWS: 'flavoro_rms_reviews_v3',
  STAFF_SESSION: 'flavoro_rms_staff_session_v3',
  CLOCK_RECORDS: 'flavoro_rms_clock_records_v3',
  CASH_DRAWER: 'flavoro_rms_cash_drawer_v3',
  TABLES_STATE: 'flavoro_rms_tables_state_v3',
  TABLES_CATALOG: 'flavoro_rms_tables_catalog_v1',
  BUMP_HISTORY: 'flavoro_rms_bump_history_v3',
  CMS: 'flavoro_rms_website_cms_v2',
  CMS_HISTORY: 'flavoro_rms_website_cms_history_v1',
  PERMISSIONS: 'flavoro_rms_permissions_v2',
  PAYROLL: 'flavoro_rms_payroll_v2',
  EXPENSES: 'flavoro_rms_expenses_v1',
  DISH_COSTS: 'flavoro_rms_dish_costs_v1',
  STAFF_DIRECTORY: 'flavoro_rms_staff_directory_v1',
  ATTENDANCE: 'flavoro_rms_attendance_v1',
  BEHAVIOR: 'flavoro_rms_behavior_v1',
  MY_ORDER_IDS: 'flavoro_public_my_order_ids_v1',
  OWNER_SETTINGS: 'flavoro_rms_owner_settings_v1',
  AUDIT_LOGS: 'flavoro_rms_audit_logs_v1',
  RIDER_REVIEWS: 'flavoro_rms_rider_reviews_v1',
};

// Event notification listeners
const listeners = new Set();
export const subscribeRMS = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// BroadcastChannel for instant cross-tab / cross-window communication
const rmsChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('flavoro_rms_channel') : null;

if (rmsChannel) {
  rmsChannel.onmessage = (msg) => {
    if (msg.data && msg.data.event) {
      listeners.forEach((fn) => {
        try {
          fn(msg.data.event, msg.data.payload);
        } catch (err) {
          console.error('RMS BroadcastChannel listener error:', err);
        }
      });
    }
  };
}

const notifyListeners = (event, payload) => {
  listeners.forEach((fn) => {
    try {
      fn(event, payload);
    } catch (err) {
      console.error('RMS listener error:', err);
    }
  });

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('flavoro_rms_sync', { detail: { event, payload } }));
  }

  if (rmsChannel) {
    try {
      rmsChannel.postMessage({ event, payload });
    } catch (e) {
      // ignore serialization errors
    }
  }
};

// Listen to window storage event for cross-tab synchrony fallback
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith('flavoro_rms_')) {
      notifyListeners('STORAGE_SYNC', { key: e.key });
    }
  });
}

// =============================================================================
// CROSS-URL REAL-TIME SYNC HUB BRIDGE
// Connects separate URLs (e.g. http://localhost:3000 vs http://localhost:3001)
// =============================================================================
const SYNC_SERVER_URL = typeof window !== 'undefined' && window.RMS_SYNC_URL 
  ? window.RMS_SYNC_URL 
  : 'http://localhost:5000';

export const pushToSyncServer = (endpoint, data) => {
  if (typeof window === 'undefined') return;
  try {
    fetch(`${SYNC_SERVER_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).catch(() => {});
  } catch (e) {}
};

// Drag & Drop Media Upload Helper (Saves image/video to Sync Server /public/uploads)
export const uploadMediaFile = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file provided'));
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      try {
        const res = await fetch(`${SYNC_SERVER_URL}/api/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type,
            base64: dataUrl,
          }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json.url) return resolve(json.url);
        }
      } catch (e) {}
      // Fallback to DataURL if sync server is offline
      resolve(dataUrl);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

// Hydrate local store from Sync Hub on page load so separate URLs stay synced even after refresh
export const hydrateFromSyncServer = async () => {
  if (typeof window === 'undefined') return;
  try {
    const [cmsRes, permRes, invRes, tblRes, ordRes, resRes, staffRes, ownerSettingsRes, auditRes, riderRevRes] = await Promise.all([
      fetch(`${SYNC_SERVER_URL}/api/cms`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${SYNC_SERVER_URL}/api/permissions`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${SYNC_SERVER_URL}/api/inventory`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${SYNC_SERVER_URL}/api/tables`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${SYNC_SERVER_URL}/api/orders`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${SYNC_SERVER_URL}/api/reservations`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${SYNC_SERVER_URL}/api/staff`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${SYNC_SERVER_URL}/api/owner-settings`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${SYNC_SERVER_URL}/api/audit-logs`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${SYNC_SERVER_URL}/api/rider-reviews`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);
    if (cmsRes && Object.keys(cmsRes).length > 0) {
      const merged = deepMergeCMS(INITIAL_CMS, cmsRes);
      localStorage.setItem(STORAGE_KEYS.CMS, JSON.stringify(merged));
      notifyListeners('CMS_UPDATED', merged);
    }
    if (permRes && Object.keys(permRes).length > 0) {
      const mergedPerm = { ...DEFAULT_ROLE_PERMISSIONS, ...permRes };
      localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(mergedPerm));
      notifyListeners('PERMISSIONS_UPDATED', mergedPerm);
    }
    if (invRes && Object.keys(invRes).length > 0) {
      const mergedInv = { ...getInventoryState(), ...invRes };
      localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(mergedInv));
      notifyListeners('INVENTORY_UPDATED', mergedInv);
    }
    if (tblRes?.catalog) {
      localStorage.setItem(STORAGE_KEYS.TABLES_CATALOG, JSON.stringify(tblRes.catalog));
      notifyListeners('TABLES_UPDATED', tblRes);
    }
    if (tblRes?.state) {
      localStorage.setItem(STORAGE_KEYS.TABLES_STATE, JSON.stringify(tblRes.state));
      notifyListeners('TABLE_STATE_UPDATED', tblRes.state);
    }
    if (Array.isArray(ordRes) && ordRes.length > 0) {
      const localOrders = getOrders();
      const map = new Map();
      [...localOrders, ...ordRes].forEach((o) => {
        if (o && o.id) map.set(o.id, o);
      });
      const mergedOrders = Array.from(map.values()).sort(
        (a, b) => new Date(b.placedAt || 0).getTime() - new Date(a.placedAt || 0).getTime()
      );
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(mergedOrders));
      notifyListeners('ORDER_UPDATED', {});
    }
    if (Array.isArray(resRes) && resRes.length > 0) {
      const localRes = getReservations();
      const rMap = new Map();
      [...localRes, ...resRes].forEach((r) => {
        if (r && r.id) rMap.set(r.id, r);
      });
      localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(Array.from(rMap.values())));
      notifyListeners('RESERVATION_UPDATED', {});
    }
    if (Array.isArray(staffRes) && staffRes.length > 0) {
      localStorage.setItem(STORAGE_KEYS.STAFF_DIRECTORY, JSON.stringify(staffRes));
      notifyListeners('STAFF_DIRECTORY_UPDATED', staffRes);
    }
    if (ownerSettingsRes && Object.keys(ownerSettingsRes).length > 0) {
      const mergedOwner = { ...DEFAULT_OWNER_SETTINGS, ...ownerSettingsRes };
      localStorage.setItem(STORAGE_KEYS.OWNER_SETTINGS, JSON.stringify(mergedOwner));
      notifyListeners('OWNER_SETTINGS_UPDATED', mergedOwner);
    }
    if (Array.isArray(auditRes) && auditRes.length > 0) {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditRes));
      notifyListeners('AUDIT_LOG_UPDATED', auditRes);
    }
    if (Array.isArray(riderRevRes) && riderRevRes.length > 0) {
      const localRev = getRiderReviews();
      const map = new Map();
      [...localRev, ...riderRevRes].forEach((r) => {
        if (r && r.id) map.set(r.id, r);
      });
      const merged = Array.from(map.values()).sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
      localStorage.setItem(STORAGE_KEYS.RIDER_REVIEWS, JSON.stringify(merged));
      notifyListeners('RIDER_REVIEWS_UPDATED', merged);
    }
  } catch (e) {}
};

if (typeof window !== 'undefined') {
  setTimeout(() => {
    hydrateFromSyncServer();
  }, 50);
}

// Listen to real-time events from the Sync Server
if (typeof window !== 'undefined' && typeof EventSource !== 'undefined') {
  try {
    const evtSource = new EventSource(`${SYNC_SERVER_URL}/api/events`);
    evtSource.addEventListener('rms_sync', (e) => {
      try {
        const { event, payload } = JSON.parse(e.data);
        if (event === 'NEW_ORDER') {
          const current = getOrders();
          if (!current.some((o) => o.id === payload.id)) {
            localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([payload, ...current]));
            notifyListeners('NEW_ORDER', payload);
          }
        } else if (event === 'ORDER_UPDATED') {
          const current = getOrders();
          const updated = current.map((o) =>
            o.id === payload.orderId ? { ...o, ...(payload.meta || {}), status: payload.status ?? o.status } : o
          );
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
          notifyListeners('ORDER_UPDATED', payload);
        } else if (event === 'RIDER_LOCATION_UPDATED') {
          const current = getOrders();
          const updated = current.map((o) =>
            o.id === payload.orderId ? { ...o, riderLocation: payload.riderLocation } : o
          );
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
          notifyListeners('RIDER_LOCATION_UPDATED', payload);
        } else if (event === 'STAFF_DIRECTORY_UPDATED') {
          if (Array.isArray(payload)) {
            localStorage.setItem(STORAGE_KEYS.STAFF_DIRECTORY, JSON.stringify(payload));
            notifyListeners('STAFF_DIRECTORY_UPDATED', payload);
          }
        } else if (event === 'ORDER_EDITED') {
          const current = getOrders();
          const updated = current.map((o) => (o.id === payload.id ? payload : o));
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
          notifyListeners('ORDER_EDITED', payload);
        } else if (event === 'ORDER_DELETED') {
          const current = getOrders();
          const updated = current.filter((o) => o.id !== payload.orderId);
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
          notifyListeners('ORDER_DELETED', payload);
        } else if (event === 'NEW_RESERVATION') {
          const current = getReservations();
          if (!current.some((r) => r.id === payload.id)) {
            localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify([payload, ...current]));
            notifyListeners('NEW_RESERVATION', payload);
          }
        } else if (event === 'RESERVATION_UPDATED') {
          const current = getReservations();
          const updated = current.map((r) => (r.id === payload.resId ? { ...r, status: payload.status } : r));
          localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
          notifyListeners('RESERVATION_UPDATED', payload);
        } else if (event === 'RESERVATION_EDITED') {
          const current = getReservations();
          const updated = current.map((r) => (r.id === payload.id ? payload : r));
          localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
          notifyListeners('RESERVATION_EDITED', payload);
        } else if (event === 'RESERVATION_DELETED') {
          const current = getReservations();
          const updated = current.filter((r) => r.id !== payload.resId);
          localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
          notifyListeners('RESERVATION_DELETED', payload);
        } else if (event === 'TABLES_UPDATED') {
          if (payload?.catalog) localStorage.setItem(STORAGE_KEYS.TABLES_CATALOG, JSON.stringify(payload.catalog));
          if (payload?.state) localStorage.setItem(STORAGE_KEYS.TABLES_STATE, JSON.stringify(payload.state));
          notifyListeners('TABLES_UPDATED', payload);
        } else if (event === 'INVENTORY_UPDATED') {
          const current = getInventoryState();
          const updated = { ...current, ...payload };
          localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(updated));
          notifyListeners('INVENTORY_UPDATED', payload);
        } else if (event === 'CMS_UPDATED') {
          localStorage.setItem(STORAGE_KEYS.CMS, JSON.stringify(payload));
          notifyListeners('CMS_UPDATED', payload);
        } else if (event === 'PERMISSIONS_UPDATED') {
          localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(payload));
          notifyListeners('PERMISSIONS_UPDATED', payload);
        } else if (event === 'OWNER_SETTINGS_UPDATED') {
          const mergedOwner = { ...DEFAULT_OWNER_SETTINGS, ...(payload || {}) };
          localStorage.setItem(STORAGE_KEYS.OWNER_SETTINGS, JSON.stringify(mergedOwner));
          notifyListeners('OWNER_SETTINGS_UPDATED', mergedOwner);
        } else if (event === 'AUDIT_LOG_UPDATED') {
          if (Array.isArray(payload)) {
            localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(payload));
            notifyListeners('AUDIT_LOG_UPDATED', payload);
          }
        } else if (event === 'FORCE_STAFF_LOGOUT') {
          notifyListeners('FORCE_STAFF_LOGOUT', payload);
        } else if (event === 'RIDER_REVIEWS_UPDATED') {
          if (Array.isArray(payload)) {
            localStorage.setItem(STORAGE_KEYS.RIDER_REVIEWS, JSON.stringify(payload));
            notifyListeners('RIDER_REVIEWS_UPDATED', payload);
          }
        }
      } catch (err) {}
    });
  } catch (e) {}
}

// =============================================================================
// 1. STAFF ROLES & OWNER PERMISSION MATRIX
// =============================================================================

export const STAFF_PROFILES = [
  {
    id: 'staff-0',
    name: 'Malik Usman',
    role: 'Owner',
    postTitle: 'Restaurant Owner',
    roleKey: 'owner',
    pin: '0000',
    phone: '+92 300 0000000',
    email: 'owner@flavoromultan.pk',
    cnic: '36302-1000001-1',
    address: 'Model Town Boulevard, Multan',
    emergencyContactName: 'Tariq Mahmood',
    emergencyContactPhone: '+92 300 9988776',
    joiningDate: '2020-01-15',
    bio: 'Founder & Managing Owner overseeing live-fire kitchen operations, hospitality standards, and multi-channel growth.',
    skills: ['Restaurant Operations', 'Financial Strategy', 'Vendor Procurement', 'VIP Guest Relations'],
    experience: '12+ years running fine-dining & charcoal grill restaurants in Multan and Lahore.',
    education: 'MBA Hospitality & Operations Management',
    isRider: false,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    color: '#FF5500',
  },
  {
    id: 'staff-1',
    name: 'Elena Moretti',
    role: 'Manager',
    postTitle: 'Floor Manager',
    roleKey: 'manager',
    pin: '1234',
    phone: '+92 301 1122334',
    email: 'elena.manager@flavoromultan.pk',
    cnic: '36302-2233445-2',
    address: 'Gulgasht Colony, Street 4, Multan',
    emergencyContactName: 'marco Moretti',
    emergencyContactPhone: '+92 301 5544332',
    joiningDate: '2021-05-10',
    bio: 'Floor & Shift Manager coordinating floor seating, family reservations, POS cash drawer audits, and rush-hour dispatch.',
    skills: ['Shift Scheduling', 'Cash Reconciliation', 'Conflict Resolution', 'VIP Floor Service'],
    experience: '7 years Floor Supervision across high-volume artisan bistros & grill houses.',
    education: 'BS Hospitality & Tourism Management',
    isRider: false,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    color: '#FF6200',
  },
  {
    id: 'staff-2',
    name: 'Matteo Moretti',
    role: 'Chef',
    postTitle: 'Executive Head Chef',
    roleKey: 'chef',
    pin: '5678',
    phone: '+92 302 2233445',
    email: 'chef.matteo@flavoromultan.pk',
    cnic: '36302-3344556-3',
    address: 'Cantt Garden Area, Multan',
    emergencyContactName: 'Elena Moretti',
    emergencyContactPhone: '+92 301 1122334',
    joiningDate: '2021-06-01',
    bio: 'Executive Head Chef leading sourdough wood-fired hearth, dry-aged steak searing, and verbal ticket execution.',
    skills: ['Wood-Fired Pizza', 'Charcoal Steaks', 'Food Hygiene HACCP', 'Menu R&D'],
    experience: '10 years culinary leadership in wood-fired kitchens and live BBQ steaks.',
    education: 'Culinary Arts Diploma & Food Safety Level 3',
    isRider: false,
    avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80',
    color: '#FFA000',
  },
  {
    id: 'staff-3',
    name: 'Marco Vieri',
    role: 'Staff',
    postTitle: 'Senior Waiter / Server',
    roleKey: 'staff',
    pin: '2222',
    phone: '+92 303 3344556',
    email: 'marco.server@flavoromultan.pk',
    cnic: '36302-4455667-5',
    address: 'Bosan Road Block C, Multan',
    emergencyContactName: 'Hamid Vieri',
    emergencyContactPhone: '+92 303 7766554',
    joiningDate: '2022-03-18',
    bio: 'Senior floor server known for fast verbal kitchen coordination, upselling signature steaks, and attentive family table care.',
    skills: ['Table Hospitality', 'Verbal Kitchen Callout', 'POS Billing', 'VIP Hosting'],
    experience: '5 years full-service restaurant dining and banquet hospitality.',
    education: 'Intermediate & Service Excellence Workshop',
    isRider: false,
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    color: '#10B981',
  },
  {
    id: 'staff-4',
    name: 'Sofia Al-Rashid',
    role: 'Reception',
    postTitle: 'Reception & Hostess',
    roleKey: 'reception',
    pin: '3333',
    phone: '+92 305 4455667',
    email: 'sofia.desk@flavoromultan.pk',
    cnic: '36302-5566778-4',
    address: 'Shah Rukn-e-Alam Colony, Multan',
    emergencyContactName: 'Rashid Khan',
    emergencyContactPhone: '+92 305 1122009',
    joiningDate: '2023-01-10',
    bio: 'Front-desk receptionist handling phone reservations, walk-in seating assignments, WhatsApp orders, and cashier checkout.',
    skills: ['Table Floorplanning', 'Phone Bookings', 'POS Cashiering', 'Guest Greeting'],
    experience: '4 years front-desk reception and digital reservation desk.',
    education: 'BA Communications & Hospitality Front Desk',
    isRider: false,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    color: '#3B82F6',
  },
];

export const DEFAULT_RIDERS = [
  {
    id: 'staff-5',
    name: 'Ali Raza',
    role: 'Staff',
    postTitle: 'Delivery Rider',
    roleKey: 'staff',
    pin: '5555',
    phone: '+92 304 7788991',
    email: 'ali.rider@flavoromultan.pk',
    cnic: '36302-8899001-7',
    address: 'Chungi No. 9, Multan',
    emergencyContactName: 'Sajid Raza (Brother)',
    emergencyContactPhone: '+92 304 1100223',
    joiningDate: '2023-08-05',
    bio: 'Lead delivery rider covering Cantt, Gulgasht, and Model Town zones with 99% on-time hot doorstep delivery and clean COD cash settlement.',
    skills: ['Multan City Navigation', 'COD Cash Settlement', 'Hot-Bag Handling', 'Live GPS Sync'],
    experience: '4 years express food delivery & fleet coordination in Multan.',
    education: 'Matriculation + Valid Motorcycle License',
    vehicle: 'Honda CD-70',
    vehiclePlate: 'MNL-4821',
    licenseNumber: 'MUL-MTR-90421',
    deliveryZones: 'Cantt, Gulgasht Colony, Model Town, Bosan Road',
    hotBagVerified: true,
    isRider: true,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    color: '#06B6D4',
  },
  {
    id: 'staff-6',
    name: 'Usman Tariq',
    role: 'Staff',
    postTitle: 'Express Delivery Rider',
    roleKey: 'staff',
    pin: '6666',
    phone: '+92 312 6655443',
    email: 'usman.rider@flavoromultan.pk',
    cnic: '36302-7744112-9',
    address: 'Shah Rukn-e-Alam Colony, Multan',
    emergencyContactName: 'Tariq Mehmood (Father)',
    emergencyContactPhone: '+92 312 9900112',
    joiningDate: '2024-02-14',
    bio: 'Fast evening rush delivery specialist equipped with insulated pizza & BBQ thermal bag, handling Wapda Town and Northern Bypass routes.',
    skills: ['Evening Rush Express', 'Pizza Box Level Care', 'Exact Change Carrier', 'GPS Sharing'],
    experience: '3 years urban food & courier delivery across Multan.',
    education: 'FSc + Commercial Bike License',
    vehicle: 'Honda CG-125',
    vehiclePlate: 'MNJ-7194',
    licenseNumber: 'MUL-MTR-98114',
    deliveryZones: 'Wapda Town, Shah Rukn-e-Alam, New Multan, Khanewal Road',
    hotBagVerified: true,
    isRider: true,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    color: '#0EA5E9',
  },
];

export const DEFAULT_ROLE_PERMISSIONS = {
  manager: {
    online_orders: true,
    rider_dispatch: true,
    offline_orders: true,
    tables: true,
    cms: true,
    sales_money: true,
    staff_payroll: true,
    owner_permissions: false,
    // Action Guardrails
    can_delete_orders: true,
    can_edit_prices: true,
    can_refund_void: true,
    can_export_reports: true,
    can_edit_payroll: false,
    can_delete_reservations: true,
    can_publish_cms: true,
  },
  chef: {
    online_orders: false,
    rider_dispatch: false,
    offline_orders: false,
    tables: false,
    cms: false,
    sales_money: false,
    staff_payroll: false,
    owner_permissions: false,
    can_delete_orders: false,
    can_edit_prices: false,
    can_refund_void: false,
    can_export_reports: false,
    can_edit_payroll: false,
    can_delete_reservations: false,
    can_publish_cms: false,
  },
  staff: {
    online_orders: true,
    rider_dispatch: true,
    offline_orders: true,
    tables: true,
    cms: false,
    sales_money: true,
    staff_payroll: false,
    owner_permissions: false,
    can_delete_orders: false,
    can_edit_prices: false,
    can_refund_void: false,
    can_export_reports: false,
    can_edit_payroll: false,
    can_delete_reservations: false,
    can_publish_cms: false,
  },
  reception: {
    online_orders: true,
    rider_dispatch: true,
    offline_orders: true,
    tables: true,
    cms: false,
    sales_money: false,
    staff_payroll: false,
    owner_permissions: false,
    can_delete_orders: false,
    can_edit_prices: false,
    can_refund_void: false,
    can_export_reports: false,
    can_edit_payroll: false,
    can_delete_reservations: true,
    can_publish_cms: false,
  },
  rider: {
    online_orders: false,
    rider_dispatch: true,
    offline_orders: false,
    tables: false,
    cms: false,
    sales_money: false,
    staff_payroll: false,
    owner_permissions: false,
    can_delete_orders: false,
    can_edit_prices: false,
    can_refund_void: false,
    can_export_reports: false,
    can_edit_payroll: false,
    can_delete_reservations: false,
    can_publish_cms: false,
  },
};

export const getRolePermissions = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PERMISSIONS);
    if (!raw) return DEFAULT_ROLE_PERMISSIONS;
    const parsed = JSON.parse(raw);
    const merged = {};
    Object.keys(DEFAULT_ROLE_PERMISSIONS).forEach((rk) => {
      merged[rk] = { ...DEFAULT_ROLE_PERMISSIONS[rk], ...(parsed[rk] || {}) };
    });
    return merged;
  } catch {
    return DEFAULT_ROLE_PERMISSIONS;
  }
};

export const updateRolePermission = (roleKey, featureKey, isEnabled) => {
  const current = getRolePermissions();
  const updated = {
    ...current,
    [roleKey]: {
      ...(current[roleKey] || {}),
      [featureKey]: isEnabled,
    },
  };
  localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(updated));
  notifyListeners('PERMISSIONS_UPDATED', updated);
  pushToSyncServer('/api/permissions', updated);
  return updated;
};

export const saveFullPermissions = (nextPermissions) => {
  localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(nextPermissions));
  notifyListeners('PERMISSIONS_UPDATED', nextPermissions);
  pushToSyncServer('/api/permissions', nextPermissions);
  return nextPermissions;
};

export const hasFeatureAccess = (staff, featureKey) => {
  if (!staff) return false;
  // Owner has 100% full access to everything without restriction
  if (staff.roleKey === 'owner' || staff.role === 'Owner' || staff.role === 'Owner & Founder') return true;
  if (featureKey === 'owner_permissions') return false; // Only owner can manage permissions

  const permissions = getRolePermissions();
  const effectiveRoleKey = staff.isRider && !permissions[staff.roleKey] ? 'rider' : (staff.isRider ? 'rider' : (staff.roleKey || 'staff'));
  const roleRules = permissions[effectiveRoleKey] || permissions[staff.roleKey || 'staff'];
  if (!roleRules) return false;
  return !!roleRules[featureKey];
};

export const getStaffSession = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const loginWithPin = (pin) => {
  const dir = getStaffDirectory();
  const staff = dir.find((s) => s.pin === pin) || STAFF_PROFILES.find((s) => s.pin === pin);
  if (!staff) {
    return { success: false, message: 'Invalid 4-digit Staff PIN' };
  }
  if (staff.isSuspended) {
    return { success: false, message: `Account suspended for ${staff.name}. Contact Owner.` };
  }
  const settings = getOwnerSettings();
  const isOwnerProfile = staff.roleKey === 'owner' || staff.role === 'Owner';
  if (settings.emergencyLockdown && !isOwnerProfile) {
    return { success: false, message: 'Emergency Owner Lockdown is active. Only Owner PIN can unlock.' };
  }
  localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(staff));
  notifyListeners('STAFF_LOGIN', staff);
  return { success: true, staff };
};

export const logoutStaffSession = () => {
  localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
  notifyListeners('STAFF_LOGOUT', null);
};

// =============================================================================
// 2. KITCHEN DISPLAY SYSTEM (KDS) STATIONS
// =============================================================================

export const KDS_STATIONS = [
  { id: 'all', label: 'All Stations', icon: '👨‍🍳', color: '#FF5500' },
  { id: 'hearth', label: 'Pizza Oven', icon: '🍕', color: '#FF6200' },
  { id: 'grill', label: 'Grill & Steaks', icon: '🥩', color: '#EF4444' },
  { id: 'pasta', label: 'Pasta & Starters', icon: '🍝', color: '#FFA000' },
  { id: 'bar', label: 'Drinks & Bar', icon: '🍹', color: '#3B82F6' },
];

export const DISH_STATION_MAP = {
  // Pizzas
  'pizza-truffle-funghi': 'hearth',
  'pizza-margherita-dop': 'hearth',
  'pizza-diavola-flame': 'hearth',
  'special-truffle-margherita': 'hearth',
  'bento-diavola-pizza': 'hearth',
  'crunch-calzone-supreme': 'hearth',

  // Grills & Meats
  'special-angus-ribeye': 'grill',
  'special-lamb-shank': 'grill',
  'special-flame-chicken': 'grill',
  'burger-truffle-wagyu': 'grill',
  'bento-bogo-burger': 'grill',
  'bento-charcoal-ribeye': 'grill',
  'crunch-smash-double': 'grill',

  // Pastas & Starters
  'pasta-fettuccine-tartufo': 'pasta',
  'pasta-spaghetti-chilli': 'pasta',
  'bento-creamy-pasta': 'pasta',
  'bundle-family-feast': 'all', // split ticket
  'crunch-arancini-truffle': 'pasta',
  'starter-burrata-pugliese': 'pasta',

  // Drinks & Desserts
  'drink-blood-orange-spritz': 'bar',
  'drink-lemon-verbena': 'bar',
  'dessert-smoked-tiramisu': 'bar',
  'dessert-pistachio-cannoli': 'bar',
};

export const getItemStation = (dishId) => {
  return DISH_STATION_MAP[dishId] || 'pasta';
};

// =============================================================================
// 3. RECIPE BILL OF MATERIALS (BOM) & INGREDIENT DEPLETION
// =============================================================================

export const INITIAL_INGREDIENTS = [
  { id: 'ing-flour', name: 'Organic Italian Caputo 00 Flour', stock: 45.5, unit: 'kg', threshold: 10, costPerUnit: 2.80 },
  { id: 'ing-mozzarella', name: 'Fresh Fior di Latte Mozzarella', stock: 18.2, unit: 'kg', threshold: 5, costPerUnit: 9.50 },
  { id: 'ing-tomato', name: 'San Marzano D.O.P. Tomatoes', stock: 32.0, unit: 'kg', threshold: 8, costPerUnit: 4.20 },
  { id: 'ing-angus-beef', name: 'Prime Black Angus Ribeye Cuts', stock: 12.0, unit: 'kg', threshold: 4, costPerUnit: 28.00 },
  { id: 'ing-wagyu-patties', name: 'Smashed Wagyu Ground Beef', stock: 16.5, unit: 'kg', threshold: 5, costPerUnit: 18.50 },
  { id: 'ing-soppressata', name: 'Calabrian Spicy Soppressata', stock: 8.4, unit: 'kg', threshold: 3, costPerUnit: 14.00 },
  { id: 'ing-truffle-oil', name: 'Italian White Truffle Oil', stock: 4.2, unit: 'L', threshold: 1.5, costPerUnit: 45.00 },
  { id: 'ing-parmigiano', name: '24-Month Aged Parmigiano-Reggiano', stock: 14.0, unit: 'kg', threshold: 4, costPerUnit: 22.00 },
];

export const DISH_BOM = {
  'pizza-diavola-flame': [
    { ingredientId: 'ing-flour', qty: 0.25 },
    { ingredientId: 'ing-mozzarella', qty: 0.12 },
    { ingredientId: 'ing-tomato', qty: 0.08 },
    { ingredientId: 'ing-soppressata', qty: 0.06 },
  ],
  'pizza-margherita-dop': [
    { ingredientId: 'ing-flour', qty: 0.25 },
    { ingredientId: 'ing-mozzarella', qty: 0.15 },
    { ingredientId: 'ing-tomato', qty: 0.10 },
  ],
  'pizza-truffle-funghi': [
    { ingredientId: 'ing-flour', qty: 0.25 },
    { ingredientId: 'ing-mozzarella', qty: 0.12 },
    { ingredientId: 'ing-truffle-oil', qty: 0.02 },
  ],
  'special-angus-ribeye': [
    { ingredientId: 'ing-angus-beef', qty: 0.35 },
  ],
  'burger-truffle-wagyu': [
    { ingredientId: 'ing-wagyu-patties', qty: 0.22 },
    { ingredientId: 'ing-truffle-oil', qty: 0.015 },
    { ingredientId: 'ing-parmigiano', qty: 0.03 },
  ],
  'pasta-fettuccine-tartufo': [
    { ingredientId: 'ing-flour', qty: 0.18 },
    { ingredientId: 'ing-parmigiano', qty: 0.05 },
    { ingredientId: 'ing-truffle-oil', qty: 0.02 },
  ],
};

export const getRawIngredients = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RAW_INGREDIENTS);
    return raw ? JSON.parse(raw) : INITIAL_INGREDIENTS;
  } catch {
    return INITIAL_INGREDIENTS;
  }
};

export const saveRawIngredients = (ingredients) => {
  localStorage.setItem(STORAGE_KEYS.RAW_INGREDIENTS, JSON.stringify(ingredients));
  notifyListeners('RAW_INGREDIENTS_UPDATED', ingredients);
  return ingredients;
};

export const restockIngredient = (ingredientId, addAmount) => {
  const current = getRawIngredients();
  const updated = current.map((ing) => {
    if (ing.id === ingredientId) {
      return { ...ing, stock: Math.round((Number(ing.stock) + Number(addAmount)) * 10) / 10 };
    }
    return ing;
  });
  saveRawIngredients(updated);
  return updated;
};

export const depleteIngredientsForOrder = (order) => {
  const ingredients = getRawIngredients();
  const mutable = [...ingredients];

  (order.items || []).forEach((item) => {
    const recipe = DISH_BOM[item.id];
    if (recipe) {
      recipe.forEach((rec) => {
        const target = mutable.find((ing) => ing.id === rec.ingredientId);
        if (target) {
          const totalDeduction = rec.qty * (item.qty || 1);
          target.stock = Math.max(0, Math.round((target.stock - totalDeduction) * 100) / 100);
        }
      });
    }
  });

  saveRawIngredients(mutable);
};

// =============================================================================
// 4. MULTI-CHANNEL ORDERS MODULE
// =============================================================================

export const RESTAURANT_COORDS = { lat: 30.1978, lng: 71.4711, name: 'Koyla / Flavoro Hearth • Gulgasht, Multan' };

export const ONLINE_ORDER_STAGES = [
  { id: 'pending', label: 'Order Placed', shortLabel: 'Placed', desc: 'Waiting for restaurant confirmation' },
  { id: 'confirmed', label: 'Confirmed', shortLabel: 'Confirmed', desc: 'Restaurant confirmed your order' },
  { id: 'making', label: 'Making', shortLabel: 'Making', desc: 'Chef has started preparing your food' },
  { id: 'ready', label: 'Order Ready', shortLabel: 'Ready', desc: 'Packed hot & ready for pickup' },
  { id: 'picked_up', label: 'Picked Up', shortLabel: 'Picked Up', desc: 'Rider picked up & on the way' },
  { id: 'completed', label: 'Delivered', shortLabel: 'Delivered', desc: 'Order delivered to customer' },
];

export const PHYSICAL_ORDER_STAGES = [
  { id: 'not_ordered', label: 'Not Ordered Yet', shortLabel: 'Not Ordered', desc: 'Table open / guest browsing menu' },
  { id: 'ordered', label: 'Ordered', shortLabel: 'Ordered', desc: 'Waiter noted the table/counter order' },
  { id: 'placed', label: 'Placed', shortLabel: 'Placed', desc: 'Order called out verbally to chef' },
  { id: 'making', label: 'Making', shortLabel: 'Making', desc: 'Chef preparing food in kitchen' },
  { id: 'served', label: 'Served', shortLabel: 'Served', desc: 'Food served to table / handed at counter' },
  { id: 'done', label: 'Done', shortLabel: 'Done ✓', desc: 'Dining & billing completed' },
];

export const PAYMENT_METHOD_OPTIONS = [
  'Cash',
  'Cash on Delivery (COD)',
  'Card / Terminal POS',
  'JazzCash',
  'EasyPaisa',
  'Bank Transfer',
  'Split (Cash + Card)',
  'Pay After Meal',
];

export const PAYMENT_STATUS_OPTIONS = [
  { id: 'unpaid', label: 'Unpaid' },
  { id: 'partial', label: 'Partial Paid' },
  { id: 'paid', label: 'Paid ✓' },
  { id: 'refunded', label: 'Refunded' },
];

export const DEFAULT_CHARGE_TEMPLATES = [
  { id: 'tpl-gst', label: 'GST / Sales Tax', type: 'pct', value: 16, appliesTo: 'all', enabledByDefault: false },
  { id: 'tpl-pra', label: 'PRA / Food Authority Tax', type: 'pct', value: 5, appliesTo: 'all', enabledByDefault: false },
  { id: 'tpl-service', label: 'Dining Service Charge', type: 'pct', value: 5, appliesTo: 'dine_in', enabledByDefault: false },
  { id: 'tpl-packing', label: 'Packing / Box Charges', type: 'fixed', value: 1.5, appliesTo: 'all', enabledByDefault: false },
  { id: 'tpl-vip', label: 'VIP Hall / Charcoal Fee', type: 'fixed', value: 5, appliesTo: 'dine_in', enabledByDefault: false },
  { id: 'tpl-fuel', label: 'Rider Fuel Surcharge', type: 'fixed', value: 2, appliesTo: 'online_delivery', enabledByDefault: false },
];

export const isPhysicalOrderType = (type) => type === 'dine_in' || type === 'counter_pos';

export const normalizePhysicalStage = (status) => {
  if (!status || status === 'pending') return 'ordered';
  if (status === 'cooking') return 'making';
  if (status === 'ready') return 'served';
  if (status === 'completed' || status === 'delivered') return 'done';
  return status;
};

export const normalizeOrderStage = (status) => {
  if (status === 'cooking') return 'making';
  if (status === 'delivered' || status === 'done') return 'completed';
  return status || 'pending';
};

export const inferPaymentStatus = (order) => {
  if (order?.paymentStatus) return order.paymentStatus;
  const pm = (order?.paymentMethod || '').toLowerCase();
  if (pm.includes('online paid') || pm.includes('apple pay') || pm.includes('paid ✓')) return 'paid';
  return normalizeOrderStage(order?.status) === 'completed' ? 'paid' : 'unpaid';
};

export const calculateOrderBill = (order, overrides = {}, ownerSettings = getOwnerSettings()) => {
  const items = Array.isArray(overrides.items) ? overrides.items : (order?.items || []);
  const subtotal =
    overrides.subtotal !== undefined
      ? Number(overrides.subtotal)
      : items.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0);

  const discountType = overrides.discountType || order?.discountType || 'fixed';
  const discountValue = Number(overrides.discountValue ?? order?.discountValue ?? order?.discount ?? 0) || 0;
  const discountAmount =
    discountType === 'pct'
      ? Math.min(subtotal, Math.round(subtotal * (Math.max(0, Math.min(100, discountValue)) / 100) * 100) / 100)
      : Math.min(subtotal, Math.max(0, discountValue));

  const discountedSub = Math.max(0, subtotal - discountAmount);
  const taxEnabled = overrides.taxEnabled !== undefined ? Boolean(overrides.taxEnabled) : Boolean(order?.taxEnabled);
  const taxRate = Number(overrides.taxRate ?? order?.taxRate ?? ownerSettings?.taxRate ?? 16) || 0;
  const taxAmount = taxEnabled ? Math.round(discountedSub * (taxRate / 100) * 100) / 100 : 0;

  const isDineIn = (overrides.type || order?.type) === 'dine_in';
  const serviceChargeEnabled =
    overrides.serviceChargeEnabled !== undefined
      ? Boolean(overrides.serviceChargeEnabled)
      : order?.serviceChargeEnabled !== undefined
      ? Boolean(order.serviceChargeEnabled)
      : isDineIn && Number(ownerSettings?.serviceChargeRate || 0) > 0;
  const serviceChargeRate = Number(overrides.serviceChargeRate ?? order?.serviceChargeRate ?? ownerSettings?.serviceChargeRate ?? 0) || 0;
  const serviceChargeAmount = serviceChargeEnabled ? Math.round(discountedSub * (serviceChargeRate / 100) * 100) / 100 : 0;

  const deliveryFee = Number(overrides.deliveryFee ?? order?.deliveryFee ?? 0) || 0;
  const rawExtraCharges = Array.isArray(overrides.extraCharges)
    ? overrides.extraCharges
    : Array.isArray(order?.extraCharges)
    ? order.extraCharges
    : [];
  const extraCharges = rawExtraCharges.map((chg) => {
    const val = Math.max(0, Number(chg?.value || 0));
    const amt =
      chg?.type === 'pct'
        ? Math.round(discountedSub * (val / 100) * 100) / 100
        : Math.round(val * 100) / 100;
    return {
      id: chg?.id || `chg-${Math.random().toString(36).slice(2, 6)}`,
      label: chg?.label || 'Extra Charge',
      type: chg?.type === 'pct' ? 'pct' : 'fixed',
      value: val,
      amount: amt,
    };
  });
  const extraChargesTotal = Math.round(extraCharges.reduce((s, c) => s + c.amount, 0) * 100) / 100;

  const rawTotal = discountedSub + taxAmount + serviceChargeAmount + deliveryFee + extraChargesTotal;
  const grandTotal =
    overrides.manualTotal !== undefined && overrides.manualTotal !== '' && !Number.isNaN(Number(overrides.manualTotal))
      ? Math.max(0, Number(overrides.manualTotal))
      : Math.round(rawTotal * 100) / 100;

  const paymentStatus = overrides.paymentStatus || inferPaymentStatus(order);
  const amountPaid =
    overrides.amountPaid !== undefined && overrides.amountPaid !== ''
      ? Math.max(0, Number(overrides.amountPaid) || 0)
      : paymentStatus === 'paid'
      ? grandTotal
      : Number(order?.amountPaid || 0);

  const balanceDue = Math.max(0, Math.round((grandTotal - amountPaid) * 100) / 100);
  const changeDue = Math.max(0, Math.round((amountPaid - grandTotal) * 100) / 100);

  return {
    items,
    subtotal: Math.round(subtotal * 100) / 100,
    discountType,
    discountValue,
    discountAmount: Math.round(discountAmount * 100) / 100,
    taxEnabled,
    taxRate,
    taxAmount,
    serviceChargeEnabled,
    serviceChargeRate,
    serviceChargeAmount,
    deliveryFee,
    extraCharges,
    extraChargesTotal,
    grandTotal,
    amountPaid,
    balanceDue,
    changeDue,
  };
};

export const getMyTrackedOrderIds = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MY_ORDER_IDS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const addMyTrackedOrderId = (orderId) => {
  if (!orderId) return [];
  const current = getMyTrackedOrderIds();
  const next = [orderId, ...current.filter((id) => id !== orderId)].slice(0, 15);
  try {
    localStorage.setItem(STORAGE_KEYS.MY_ORDER_IDS, JSON.stringify(next));
  } catch (e) {}
  return next;
};

const INITIAL_ORDERS = [
  {
    id: 'ORD-8921',
    customerName: 'Hamza Malik',
    phone: '+92 301 8492011',
    type: 'online_delivery',
    status: 'making',
    tableNumber: null,
    address: 'House #42, Block B, Cantt, Multan',
    customerCoords: { lat: 30.2095, lng: 71.4522 },
    items: [
      { id: 'pizza-diavola-flame', name: 'Calabrian Diavola Rustica', qty: 2, price: 21, customizations: ['48-hr Sourdough', 'Extra Mozzarella'], station: 'hearth', completed: false },
      { id: 'burger-truffle-wagyu', name: 'Double Truffle Wagyu Burger', qty: 1, price: 22, customizations: ['Brioche Bun', 'Medium-Rare'], station: 'grill', completed: true },
    ],
    total: 64.00,
    placedAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    timeline: {
      placedAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
      confirmedAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
      startedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
    paymentMethod: 'Credit Card (Online Paid)',
    notes: 'Please ring bell and leave with security gate.',
  },
  {
    id: 'ORD-8925',
    customerName: 'Zainab Qureshi',
    phone: '+92 333 6120984',
    type: 'online_delivery',
    status: 'picked_up',
    tableNumber: null,
    address: 'Villa 14, Model Town B, Multan',
    customerCoords: { lat: 30.2145, lng: 71.4982 },
    assignedRiderId: 'staff-5',
    assignedRiderName: 'Ali Raza',
    assignedRiderPhone: '+92 304 7788991',
    riderVehicle: 'Honda CD-70 (MNL-4821)',
    riderLocation: {
      lat: 30.2062,
      lng: 71.4847,
      progressPct: 50,
      isSimulating: false,
      updatedAt: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
    },
    items: [
      { id: 'pizza-margherita-dop', name: 'Classic Margherita D.O.P.', qty: 2, price: 18, customizations: ['Extra Basil'], station: 'hearth', completed: true },
      { id: 'drink-blood-orange-spritz', name: 'Blood Orange Sparkling Spritz', qty: 2, price: 8, customizations: [], station: 'bar', completed: true },
    ],
    total: 52.00,
    placedAt: new Date(Date.now() - 26 * 60 * 1000).toISOString(),
    timeline: {
      placedAt: new Date(Date.now() - 26 * 60 * 1000).toISOString(),
      confirmedAt: new Date(Date.now() - 24 * 60 * 1000).toISOString(),
      startedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      readyAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
      pickedUpAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
    paymentMethod: 'Cash on Delivery',
    notes: 'Call upon arrival at main gate.',
  },
  {
    id: 'ORD-8922',
    customerName: 'Table 4 (Dine-In)',
    phone: '',
    type: 'dine_in',
    status: 'making',
    tableNumber: 4,
    address: null,
    items: [
      { id: 'special-angus-ribeye', name: 'Prime Black Angus Ribeye (12oz)', qty: 2, price: 38, customizations: ['Medium-Rare', 'Bone Marrow Butter'], station: 'grill', completed: false },
      { id: 'pasta-fettuccine-tartufo', name: 'Handmade Truffle Fettuccine', qty: 1, price: 24, customizations: ['Fresh Shaved Truffle'], station: 'pasta', completed: false },
    ],
    total: 100.00,
    placedAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    paymentMethod: 'Pending POS Checkout',
    notes: 'Server: Marco | Table 4 (Hearth Terrace)',
  },
  {
    id: 'ORD-8923',
    customerName: 'Ayesha Tariq',
    phone: '+92 322 7109283',
    type: 'online_pickup',
    status: 'ready',
    tableNumber: null,
    address: 'Curbside Pickup (White Honda Civic)',
    items: [
      { id: 'bundle-family-feast', name: 'The Grand Wood-Fired Feast', qty: 1, price: 49, customizations: ['2x Diavola Pizzas', 'Truffle Fries'], station: 'hearth', completed: true },
    ],
    total: 49.00,
    placedAt: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
    timeline: {
      placedAt: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
      confirmedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      startedAt: new Date(Date.now() - 16 * 60 * 1000).toISOString(),
      readyAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    },
    paymentMethod: 'Apple Pay',
    notes: 'Curbside arrival expected at 8:15 PM.',
  },
  {
    id: 'ORD-8924',
    customerName: 'Table 7 (Dine-In)',
    phone: '',
    type: 'dine_in',
    status: 'pending',
    tableNumber: 7,
    address: null,
    items: [
      { id: 'pizza-margherita-dop', name: 'Classic Margherita D.O.P.', qty: 1, price: 18, customizations: ['Gluten-Free Crust'], station: 'hearth', completed: false },
      { id: 'drink-blood-orange-spritz', name: 'Blood Orange Sparkling Spritz', qty: 2, price: 8, customizations: [], station: 'bar', completed: true },
    ],
    total: 34.00,
    placedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    paymentMethod: 'Cash on Table',
    notes: 'Server: Sofia | Table 7 (Main Dining)',
  },
];

export const getOrders = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return raw ? JSON.parse(raw) : INITIAL_ORDERS;
  } catch {
    return INITIAL_ORDERS;
  }
};

export const saveOrder = (orderData) => {
  const current = getOrders();
  const itemsWithStations = (orderData.items || []).map((it) => ({
    ...it,
    station: it.station || getItemStation(it.id),
    completed: false,
  }));

  const nowIso = new Date().toISOString();
  // Assign mild random offset around Multan if customer coords not supplied so map works out of box
  const randLatOffset = (Math.random() - 0.5) * 0.032;
  const randLngOffset = (Math.random() - 0.5) * 0.04;

  const ownerCfg = getOwnerSettings();
  const autoExtras = Array.isArray(orderData.extraCharges)
    ? orderData.extraCharges
    : (ownerCfg.chargeTemplates || [])
        .filter((t) => t.enabledByDefault && (t.appliesTo === 'all' || t.appliesTo === (orderData.type || 'online_delivery')))
        .map((t) => ({ id: t.id, label: t.label, type: t.type, value: Number(t.value || 0) }));
  const computedBill = calculateOrderBill(
    { ...orderData, items: itemsWithStations },
    {
      items: itemsWithStations,
      extraCharges: autoExtras,
      taxEnabled: orderData.taxEnabled !== undefined ? Boolean(orderData.taxEnabled) : Boolean(ownerCfg.autoApplyGst),
      manualTotal: orderData.manualTotal,
    },
    ownerCfg
  );

  const newOrder = {
    id: orderData.id || `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    customerName: orderData.customerName || 'Guest Diner',
    phone: orderData.phone || '',
    type: orderData.type || 'online_delivery',
    status: orderData.status || 'pending',
    tableNumber: orderData.tableNumber || null,
    address: orderData.address ?? (orderData.type === 'online_pickup' ? 'Self Pickup at Counter' : 'Standard Delivery'),
    customerCoords:
      orderData.customerCoords ||
      (orderData.type === 'online_delivery'
        ? {
            lat: Number((RESTAURANT_COORDS.lat + randLatOffset).toFixed(5)),
            lng: Number((RESTAURANT_COORDS.lng + randLngOffset).toFixed(5)),
          }
        : null),
    items: itemsWithStations,
    subtotal: computedBill.subtotal,
    discount: computedBill.discountAmount,
    discountType: computedBill.discountType,
    discountValue: computedBill.discountValue,
    taxEnabled: computedBill.taxEnabled,
    taxRate: computedBill.taxRate,
    taxAmount: computedBill.taxAmount,
    serviceChargeEnabled: computedBill.serviceChargeEnabled,
    serviceChargeRate: computedBill.serviceChargeRate,
    serviceChargeAmount: computedBill.serviceChargeAmount,
    deliveryFee: computedBill.deliveryFee,
    extraCharges: computedBill.extraCharges,
    extraChargesTotal: computedBill.extraChargesTotal,
    total: Number(orderData.total !== undefined && orderData.extraCharges !== undefined ? orderData.total : computedBill.grandTotal),
    placedAt: nowIso,
    timeline: { placedAt: nowIso },
    paymentMethod: orderData.paymentMethod || (isPhysicalOrderType(orderData.type) ? 'Cash' : 'Cash on Delivery (COD)'),
    paymentStatus: orderData.paymentStatus || inferPaymentStatus(orderData),
    amountPaid: Number(orderData.amountPaid) || 0,
    changeDue: Number(orderData.changeDue) || 0,
    invoiceNumber: orderData.invoiceNumber || `INV-${Date.now().toString().slice(-6)}`,
    notes: orderData.notes || '',
    serverName: orderData.serverName || '',
  };

  const updated = [newOrder, ...current];
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
  if (newOrder.type && newOrder.type.startsWith('online')) {
    addMyTrackedOrderId(newOrder.id);
  }
  notifyListeners('NEW_ORDER', newOrder);
  pushToSyncServer('/api/orders', newOrder);
  return newOrder;
};

export const updateOrderStatus = (orderId, newStatus, extraMeta = {}) => {
  const current = getOrders();
  const target = current.find((ord) => ord.id === orderId);
  const nowIso = new Date().toISOString();
  const isPhysical = isPhysicalOrderType(target?.type) || ['not_ordered', 'ordered', 'placed', 'served', 'done'].includes(newStatus);
  const nextStatus = isPhysical ? normalizePhysicalStage(newStatus) : normalizeOrderStage(newStatus);
  const isCompletedNow = nextStatus === 'completed' || nextStatus === 'done';
  const wasCompletedBefore = target && (normalizeOrderStage(target.status) === 'completed' || target.status === 'done');

  // If completing/delivering, deplete raw ingredients via Recipe BOM
  if (isCompletedNow && target && !wasCompletedBefore) {
    depleteIngredientsForOrder(target);
  }

  // Push to bump history buffer
  if (nextStatus === 'ready' || nextStatus === 'served' || isCompletedNow) {
    try {
      const historyRaw = localStorage.getItem(STORAGE_KEYS.BUMP_HISTORY);
      const history = historyRaw ? JSON.parse(historyRaw) : [];
      history.unshift({ orderId, prevStatus: target?.status || 'pending', timestamp: Date.now() });
      localStorage.setItem(STORAGE_KEYS.BUMP_HISTORY, JSON.stringify(history.slice(0, 10)));
    } catch (e) {}
  }

  const nextTimeline = {
    ...(target?.timeline || { placedAt: target?.placedAt || nowIso }),
    ...(nextStatus === 'ordered' ? { orderedAt: nowIso } : {}),
    ...(nextStatus === 'placed' || nextStatus === 'confirmed' ? { confirmedAt: nowIso } : {}),
    ...(nextStatus === 'making' ? { startedAt: nowIso } : {}),
    ...(nextStatus === 'ready' || nextStatus === 'served' ? { readyAt: nowIso } : {}),
    ...(nextStatus === 'accepted' ? { acceptedAt: nowIso } : {}),
    ...(nextStatus === 'picked_up' ? { pickedUpAt: nowIso } : {}),
    ...(nextStatus === 'on_the_way' ? { onTheWayAt: nowIso } : {}),
    ...(isCompletedNow ? { deliveredAt: nowIso } : {}),
    ...(nextStatus === 'cancelled' ? { cancelledAt: nowIso } : {}),
  };

  const mergedMeta = { ...extraMeta, timeline: nextTimeline };

  const updated = current.map((ord) =>
    ord.id === orderId ? { ...ord, ...mergedMeta, status: nextStatus } : ord
  );
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
  notifyListeners('ORDER_UPDATED', { orderId, status: nextStatus, meta: mergedMeta });
  pushToSyncServer('/api/orders', { action: 'update_status', orderId, status: nextStatus, meta: mergedMeta });
  return updated;
};

export const settleOrderBill = (orderId, billUpdates = {}) => {
  const current = getOrders();
  const existing = current.find((o) => o.id === orderId);
  if (!existing) return current;

  const prevPaid = inferPaymentStatus(existing) === 'paid';
  const nextPayStatus = billUpdates.paymentStatus || existing.paymentStatus || 'unpaid';
  const nextMethod = billUpdates.paymentMethod || existing.paymentMethod || 'Cash';
  const nextTotal = Number(billUpdates.total ?? existing.total ?? 0);
  const nowIso = new Date().toISOString();

  const updatedOrders = editOrder(orderId, {
    ...billUpdates,
    invoiceNumber: billUpdates.invoiceNumber || existing.invoiceNumber || `INV-${orderId.replace(/[^0-9A-Z]/g, '').slice(-5)}`,
    paidAt: nextPayStatus === 'paid' ? (billUpdates.paidAt || nowIso) : existing.paidAt || null,
  });

  // Update Cash / Card drawer when newly settled as Paid
  if (!prevPaid && nextPayStatus === 'paid' && nextTotal > 0) {
    const drawer = getCashDrawer();
    const isCash = nextMethod.toLowerCase().includes('cash') && !nextMethod.toLowerCase().includes('jazz');
    updateCashDrawerConfig({
      cashInSales: isCash ? drawer.cashInSales + nextTotal : drawer.cashInSales,
      cardSales: !isCash ? drawer.cardSales + nextTotal : drawer.cardSales,
    });
  }

  return updatedOrders;
};

export const assignOrderRider = (orderId, rider) => {
  const meta = rider
    ? {
        assignedRiderId: rider.id,
        assignedRiderName: rider.name,
        assignedRiderPhone: rider.phone || '+92 304 7788991',
        riderVehicle: rider.vehicle || 'Delivery Bike',
      }
    : {
        assignedRiderId: null,
        assignedRiderName: null,
        assignedRiderPhone: null,
        riderVehicle: null,
      };
  return editOrder(orderId, meta);
};

export const updateOrderRiderLocation = (orderId, riderLocation) => {
  const payloadLoc = {
    ...riderLocation,
    updatedAt: new Date().toISOString(),
  };
  const current = getOrders();
  const updated = current.map((ord) =>
    ord.id === orderId ? { ...ord, riderLocation: payloadLoc } : ord
  );
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
  notifyListeners('RIDER_LOCATION_UPDATED', { orderId, riderLocation: payloadLoc });
  pushToSyncServer('/api/rider-location', { orderId, riderLocation: payloadLoc });
  return updated;
};

export const editOrder = (orderId, updates) => {
  const current = getOrders();
  let editedOrder = null;
  const updated = current.map((ord) => {
    if (ord.id === orderId) {
      editedOrder = { ...ord, ...updates };
      return editedOrder;
    }
    return ord;
  });
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
  if (editedOrder) {
    notifyListeners('ORDER_EDITED', editedOrder);
    pushToSyncServer('/api/orders', { action: 'edit_order', order: editedOrder });
  }
  return updated;
};

export const deleteOrder = (orderId) => {
  const current = getOrders();
  const updated = current.filter((ord) => ord.id !== orderId);
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
  notifyListeners('ORDER_DELETED', { orderId });
  pushToSyncServer('/api/orders', { action: 'delete_order', orderId });
  return updated;
};

export const toggleOrderItemCompleted = (orderId, itemIndex) => {
  const current = getOrders();
  const updated = current.map((ord) => {
    if (ord.id === orderId) {
      const nextItems = [...ord.items];
      if (nextItems[itemIndex]) {
        nextItems[itemIndex] = {
          ...nextItems[itemIndex],
          completed: !nextItems[itemIndex].completed,
        };
      }
      return { ...ord, items: nextItems };
    }
    return ord;
  });
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
  notifyListeners('ORDER_UPDATED', { orderId });
  return updated;
};

export const recallLastBumpedOrder = () => {
  try {
    const historyRaw = localStorage.getItem(STORAGE_KEYS.BUMP_HISTORY);
    const history = historyRaw ? JSON.parse(historyRaw) : [];
    if (history.length === 0) return null;

    const last = history.shift();
    localStorage.setItem(STORAGE_KEYS.BUMP_HISTORY, JSON.stringify(history));

    const current = getOrders();
    const updated = current.map((ord) => (ord.id === last.orderId ? { ...ord, status: last.prevStatus } : ord));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    notifyListeners('ORDER_UPDATED', { orderId: last.orderId, status: last.prevStatus });
    return last.orderId;
  } catch {
    return null;
  }
};

// =============================================================================
// 5. TABLE RESERVATIONS & FLOORPLAN MATRIX
// =============================================================================

export const RESTAURANT_TABLES = [
  { id: 1, name: 'Table 1', zone: 'Main Dining Hall', seats: 2, position: 'Window Alcove' },
  { id: 2, name: 'Table 2', zone: 'Main Dining Hall', seats: 6, position: 'Grand Center' },
  { id: 3, name: 'Table 3', zone: 'Main Dining Hall', seats: 4, position: 'Plush Leather Booth' },
  { id: 4, name: 'Table 4', zone: 'Ember Hearth Terrace', seats: 4, position: 'Live Oven View' },
  { id: 5, name: 'Table 5', zone: 'Ember Hearth Terrace', seats: 2, position: 'Heated Garden Patio' },
  { id: 6, name: 'Table 6', zone: 'Ember Hearth Terrace', seats: 6, position: 'Panoramic Pergola' },
  { id: 7, name: 'Table 7', zone: 'Main Dining Hall', seats: 4, position: 'Intimate Corner' },
  { id: 8, name: 'Table 8', zone: 'Main Dining Hall', seats: 2, position: 'Bistro Window' },
  { id: 9, name: 'Table 9', zone: 'Private Cellar Salon', seats: 2, position: 'Sommelier Vault' },
  { id: 10, name: 'Table 10', zone: 'Private Cellar Salon', seats: 8, position: 'Executive Chef Table' },
  { id: 11, name: 'Table 11', zone: 'Main Dining Hall', seats: 4, position: 'Velvet Banquet' },
  { id: 12, name: 'Table 12', zone: 'Ember Hearth Terrace', seats: 4, position: 'Courtyard Lantern' },
];

const INITIAL_RESERVATIONS = [
  {
    id: 'RES-301',
    guestName: 'Dr. Zeeshan Haider',
    phone: '+92 300 9654321',
    date: new Date().toISOString().split('T')[0],
    time: '20:00',
    partySize: 4,
    zone: 'Ember Hearth Terrace',
    tableNumber: 4,
    status: 'seated',
    specialRequest: 'Anniversary celebration. Warm booth requested.',
  },
  {
    id: 'RES-302',
    guestName: 'Fatima Zahra',
    phone: '+92 333 4455667',
    date: new Date().toISOString().split('T')[0],
    time: '20:30',
    partySize: 2,
    zone: 'Private Cellar Salon',
    tableNumber: 9,
    status: 'confirmed',
    specialRequest: 'Chef tasting wine pairing preference.',
  },
  {
    id: 'RES-303',
    guestName: 'Khurram Shehzad',
    phone: '+92 312 8899001',
    date: new Date().toISOString().split('T')[0],
    time: '21:00',
    partySize: 6,
    zone: 'Main Dining Hall',
    tableNumber: 2,
    status: 'confirmed',
    specialRequest: 'High chair needed for 1 child.',
  },
];

export const getReservations = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
    return raw ? JSON.parse(raw) : INITIAL_RESERVATIONS;
  } catch {
    return INITIAL_RESERVATIONS;
  }
};

export const saveReservation = (resData) => {
  const current = getReservations();
  const catalog = getTablesCatalog();
  const targetZone = resData.seatingArea || resData.zone || 'Main Dining Hall';
  const guestsNum = Math.max(1, Number(resData.guests || resData.partySize || 2));

  // Smart table assignment if customer didn't pick a specific table ID
  let resolvedTableNumber = resData.tableNumber ? Number(resData.tableNumber) : null;
  if (!resolvedTableNumber && catalog.length > 0) {
    const busyIds = new Set(
      current
        .filter((r) => r.date === (resData.date || new Date().toISOString().split('T')[0]) && r.time === resData.time && r.status !== 'cancelled' && r.status !== 'completed')
        .map((r) => Number(r.tableNumber))
    );
    const matchingZone = catalog.filter(
      (t) => t.zone.toLowerCase().includes(targetZone.toLowerCase().split(' ')[0]) && Number(t.seats) >= guestsNum && !busyIds.has(Number(t.id))
    );
    const anyFree = catalog.filter((t) => Number(t.seats) >= guestsNum && !busyIds.has(Number(t.id)));
    resolvedTableNumber = (matchingZone[0] || anyFree[0] || catalog[0])?.id || 1;
  }

  const assignedTableObj = catalog.find((t) => Number(t.id) === Number(resolvedTableNumber));

  const newRes = {
    id: `RES-${Math.floor(100 + Math.random() * 900)}`,
    guestName: resData.name || resData.guestName || 'Valued Guest',
    phone: resData.phone || '',
    date: resData.date || new Date().toISOString().split('T')[0],
    time: resData.time || '7:30 PM',
    duration: resData.duration || '1.5 Hrs',
    partySize: guestsNum,
    zone: assignedTableObj?.zone || targetZone,
    tableNumber: resolvedTableNumber || 1,
    occasion: resData.occasion || 'Casual Dining',
    advanceDeposit: Number(resData.advanceDeposit || 0),
    status: 'confirmed',
    specialRequest: resData.specialRequests || resData.specialRequest || 'Table booking via website',
    createdAt: new Date().toISOString(),
  };

  const updated = [newRes, ...current];
  localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
  notifyListeners('NEW_RESERVATION', newRes);
  pushToSyncServer('/api/reservations', newRes);
  return newRes;
};

export const updateReservationStatus = (resId, newStatus, tableNumber = null) => {
  const current = getReservations();
  const updated = current.map((res) => {
    if (res.id === resId) {
      return {
        ...res,
        status: newStatus,
        tableNumber: tableNumber !== null ? tableNumber : res.tableNumber,
      };
    }
    return res;
  });
  localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
  notifyListeners('RESERVATION_UPDATED', { resId, status: newStatus });
  pushToSyncServer('/api/reservations', { action: 'update_status', resId, status: newStatus, tableNumber });
  return updated;
};

export const editReservation = (resId, updates) => {
  const current = getReservations();
  let editedRes = null;
  const updated = current.map((res) => {
    if (res.id === resId) {
      editedRes = { ...res, ...updates };
      return editedRes;
    }
    return res;
  });
  localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
  if (editedRes) {
    notifyListeners('RESERVATION_EDITED', editedRes);
    pushToSyncServer('/api/reservations', { action: 'edit_reservation', reservation: editedRes });
  }
  return updated;
};

export const deleteReservation = (resId) => {
  const current = getReservations();
  const updated = current.filter((res) => res.id !== resId);
  localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
  notifyListeners('RESERVATION_DELETED', { resId });
  pushToSyncServer('/api/reservations', { action: 'delete_reservation', resId });
  return updated;
};

// Dynamic Tables Catalog CRUD (Add / Edit / Delete Restaurant Tables)
export const getTablesCatalog = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TABLES_CATALOG);
    return raw ? JSON.parse(raw) : RESTAURANT_TABLES;
  } catch {
    return RESTAURANT_TABLES;
  }
};

export const addTable = (tableData) => {
  const catalog = getTablesCatalog();
  const maxId = catalog.reduce((m, t) => Math.max(m, Number(t.id) || 0), 0);
  const nextId = maxId + 1;
  const newTable = {
    id: nextId,
    name: tableData.name || `Table ${nextId}`,
    zone: tableData.zone || 'Main Dining Hall',
    seats: Number(tableData.seats) || 4,
    position: tableData.position || 'Floor Section',
  };
  const updated = [...catalog, newTable];
  localStorage.setItem(STORAGE_KEYS.TABLES_CATALOG, JSON.stringify(updated));
  notifyListeners('TABLES_UPDATED', { catalog: updated });
  pushToSyncServer('/api/tables', { catalog: updated });
  return updated;
};

export const editTable = (tableId, updates) => {
  const catalog = getTablesCatalog();
  const updated = catalog.map((t) => (t.id === tableId ? { ...t, ...updates, seats: Number(updates.seats ?? t.seats) } : t));
  localStorage.setItem(STORAGE_KEYS.TABLES_CATALOG, JSON.stringify(updated));
  notifyListeners('TABLES_UPDATED', { catalog: updated });
  pushToSyncServer('/api/tables', { catalog: updated });
  return updated;
};

export const deleteTable = (tableId) => {
  const catalog = getTablesCatalog();
  const updated = catalog.filter((t) => t.id !== tableId);
  localStorage.setItem(STORAGE_KEYS.TABLES_CATALOG, JSON.stringify(updated));
  notifyListeners('TABLES_UPDATED', { catalog: updated });
  pushToSyncServer('/api/tables', { catalog: updated });
  return updated;
};

// Floorplan Table State Override: 'free' | 'seated' | 'check_dropped' | 'bussing'
export const getTablesState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TABLES_STATE);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const setTableOverrideStatus = (tableId, status, details = {}) => {
  const current = getTablesState();
  const updated = {
    ...current,
    [tableId]: {
      status,
      updatedAt: new Date().toISOString(),
      ...details,
    },
  };
  localStorage.setItem(STORAGE_KEYS.TABLES_STATE, JSON.stringify(updated));
  notifyListeners('TABLE_STATE_UPDATED', { tableId, status });
  return updated;
};

// =============================================================================
// 6. MENU & 86'd DISH SYNC
// =============================================================================

export const getInventoryState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const toggleDishStock = (dishId) => {
  const current = getInventoryState();
  const isCurrentlySoldOut = !!current[dishId]?.isSoldOut;
  const updated = {
    ...current,
    [dishId]: {
      ...current[dishId],
      isSoldOut: !isCurrentlySoldOut,
      updatedAt: new Date().toISOString(),
    },
  };
  localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(updated));
  notifyListeners('INVENTORY_UPDATED', { dishId, isSoldOut: !isCurrentlySoldOut });
  pushToSyncServer('/api/inventory', { [dishId]: { isSoldOut: !isCurrentlySoldOut, updatedAt: new Date().toISOString() } });
  return updated;
};

export const isDishSoldOut = (dishId) => {
  const state = getInventoryState();
  return !!state[dishId]?.isSoldOut;
};

// =============================================================================
// 7. CASH DRAWER & DAILY Z-REPORT RECONCILIATION
// =============================================================================

export const getCashDrawer = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CASH_DRAWER);
    return raw
      ? JSON.parse(raw)
      : {
          drawerId: 'DRAWER-01',
          openedAt: new Date().toISOString().split('T')[0] + ' 10:00:00',
          startingFloat: 250.00,
          cashInSales: 412.00,
          cardSales: 684.00,
          cashPayouts: 0.00,
          status: 'open',
        };
  } catch {
    return {
      drawerId: 'DRAWER-01',
      openedAt: new Date().toISOString().split('T')[0] + ' 10:00:00',
      startingFloat: 250.00,
      cashInSales: 412.00,
      cardSales: 684.00,
      cashPayouts: 0.00,
      status: 'open',
    };
  }
};

export const closeCashDrawer = (countedCash, managerName = 'Elena Moretti') => {
  const drawer = getCashDrawer();
  const totalExpected = drawer.startingFloat + drawer.cashInSales - drawer.cashPayouts;
  const variance = countedCash - totalExpected;

  const zReport = {
    reportId: `Z-REP-${Date.now().toString().slice(-6)}`,
    generatedAt: new Date().toISOString(),
    managerName,
    drawerId: drawer.drawerId,
    startingFloat: drawer.startingFloat,
    cashSales: drawer.cashInSales,
    cardSales: drawer.cardSales,
    grossSales: drawer.cashInSales + drawer.cardSales,
    taxCollected: (drawer.cashInSales + drawer.cardSales) * (Number(getOwnerSettings()?.taxRate ?? 16) / 100),
    expectedCash: totalExpected,
    countedCash,
    variance,
    status: 'closed',
  };

  const updatedDrawer = {
    ...drawer,
    status: 'closed',
    closedAt: new Date().toISOString(),
    lastZReport: zReport,
  };

  localStorage.setItem(STORAGE_KEYS.CASH_DRAWER, JSON.stringify(updatedDrawer));
  notifyListeners('DRAWER_CLOSED', zReport);
  return zReport;
};

export const updateCashDrawerConfig = (updates) => {
  const drawer = getCashDrawer();
  const updated = {
    ...drawer,
    ...updates,
    startingFloat: Number(updates.startingFloat ?? drawer.startingFloat),
    cashInSales: Number(updates.cashInSales ?? drawer.cashInSales),
    cardSales: Number(updates.cardSales ?? drawer.cardSales),
    cashPayouts: Number(updates.cashPayouts ?? drawer.cashPayouts),
  };
  localStorage.setItem(STORAGE_KEYS.CASH_DRAWER, JSON.stringify(updated));
  notifyListeners('CASH_DRAWER_UPDATED', updated);
  return updated;
};

// =============================================================================
// 8. STAFF TIMECLOCK SHIFTS
// =============================================================================

export const getClockRecords = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CLOCK_RECORDS);
    return raw
      ? JSON.parse(raw)
      : [
          { id: 'clk-1', staffId: 'staff-1', staffName: 'Elena Moretti', role: 'General Manager', clockIn: '09:45 AM', clockOut: null, status: 'on_shift', hoursWorked: 6.2 },
          { id: 'clk-2', staffId: 'staff-2', staffName: 'Chef Matteo', role: 'Head Chef', clockIn: '10:15 AM', clockOut: null, status: 'on_shift', hoursWorked: 5.7 },
          { id: 'clk-3', staffId: 'staff-3', staffName: 'Marco Vieri', role: 'Lead Cashier', clockIn: '11:00 AM', clockOut: null, status: 'on_shift', hoursWorked: 5.0 },
          { id: 'clk-4', staffId: 'staff-4', staffName: 'Sofia Al-Rashid', role: 'Head Host', clockIn: '11:30 AM', clockOut: null, status: 'on_shift', hoursWorked: 4.5 },
        ];
  } catch {
    return [];
  }
};

export const toggleStaffClock = (staffId) => {
  const records = getClockRecords();
  const staff = STAFF_PROFILES.find((s) => s.id === staffId);
  if (!staff) return records;

  const existing = records.find((r) => r.staffId === staffId && r.status === 'on_shift');

  let updated;
  if (existing) {
    // Clock out
    updated = records.map((r) =>
      r.id === existing.id
        ? {
            ...r,
            clockOut: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: 'completed',
          }
        : r
    );
  } else {
    // Clock in
    const newRecord = {
      id: `clk-${Date.now().toString().slice(-4)}`,
      staffId: staff.id,
      staffName: staff.name,
      role: staff.role,
      clockIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      clockOut: null,
      status: 'on_shift',
      hoursWorked: 0.1,
    };
    updated = [newRecord, ...records];
  }

  localStorage.setItem(STORAGE_KEYS.CLOCK_RECORDS, JSON.stringify(updated));
  notifyListeners('CLOCK_UPDATED', { staffId });
  return updated;
};

// Aliases for backwards compatibility
export const INGREDIENTS_CATALOG = INITIAL_INGREDIENTS;

// =============================================================================
// 9. DUAL-CHANNEL ORDER SEPARATION (ONLINE VS OFFLINE)
// =============================================================================

export const getOnlineOrders = () => {
  return getOrders().filter((o) => o.type === 'online_delivery' || o.type === 'online_pickup');
};

export const getOfflineOrders = () => {
  return getOrders().filter((o) => o.type === 'dine_in' || o.type === 'counter_pos');
};

// =============================================================================
// 10. FULL WEBSITE CONTENT MANAGEMENT SYSTEM (CMS) — EVERY PAGE & SECTION
// =============================================================================

export function deepMergeCMS(target, source) {
  if (!source || typeof source !== 'object') return target;
  const output = Array.isArray(target) ? [...target] : { ...target };
  Object.keys(source).forEach((key) => {
    const val = source[key];
    if (Array.isArray(val)) {
      output[key] = val;
    } else if (val && typeof val === 'object' && target && typeof target[key] === 'object' && !Array.isArray(target[key])) {
      output[key] = deepMergeCMS(target[key], val);
    } else if (val !== undefined) {
      output[key] = val;
    }
  });
  return output;
}

export const INITIAL_CMS = {
  brandName: 'Flavoro Restaurant',
  tagline: 'Live-Fire Artisan Hearth & Charcoal Grill',
  themeColor: '#FF5500',
  secondaryColor: '#FFA000',
  backgroundColor: '#070504',
  surfaceColor: '#120F0D',
  textColor: '#FFFFFF',
  mutedTextColor: '#C4BCB4',
  buttonBgColor: '#FF5500',
  buttonTextColor: '#FFFFFF',
  phone: '+92 (61) 456-7890',
  whatsapp: '+92 300 1234567',
  email: 'concierge@flavoro.com',
  address: '742 Evergreen Promenade, Culinary District, Multan',
  openingHours: 'Mon - Sun: 12:00 PM - 1:00 AM',
  heroBadge: 'Good Food, Good Mood',
  heroTitle: 'Delicious Food',
  heroSubtitle: 'Experience the perfect blend of taste, quality, and happiness in every bite.',
  heroBtnPrimary: 'Order Now',
  heroBtnSecondary: 'Book a Table',
  offerDiscount: '50% off',
  offerHeadline: 'Weekend Artisan Pizza Festival',
  offerSubtext: "Good food brings people together, Don't miss out!",

  rmsPortal: {
    portalTitle: 'Flavoro RMS',
    portalSubtitle: 'Full Restaurant Command & Subsystems Hub',
    logoUrl: '',
    primaryColor: '#FF5500',
    accentColor: '#FFA000',
    backgroundColor: '#070504',
    cardBgColor: '#120F0D',
    showKpiStrip: true,
    showRoleSwitcherBar: true,
    receiptFooterNote: 'Thank you for dining with us!',
    riderPortalTitle: 'Flavoro Rider App',
    riderPortalSubtitle: 'Accept orders, mark Picked → On the Way → Delivered, and settle COD cash cleanly.',
    tabLabels: {
      sales_money: '1. System Dashboard',
      online_orders: '2. Online Orders',
      rider_dispatch: '3. Rider System',
      offline_orders: '4. Physical Orders',
      tables: '5. Tables & Bookings',
      cms: '6. Website & RMS CMS',
      staff_payroll: '7. Staff & Behavior',
      owner_permissions: '8. Owner Controls',
    },
  },

  navbar: {
    brandLabel: 'Flavoro',
    brandSubtext: 'Live-Fire Kitchen',
    logoUrl: '',
    searchPlaceholder: 'Search signature dishes, steaks, pasta...',
    bookBtnText: 'Book a Table',
    cartBtnLabel: 'Cart',
    links: [
      { id: 'home', label: 'Home', path: '/' },
      { id: 'menu', label: 'Menu', path: '/menu' },
      { id: 'offers', label: 'Offers', path: '/offers' },
      { id: 'gallery', label: 'Gallery', path: '/gallery' },
      { id: 'about', label: 'About', path: '/about' },
      { id: 'chefs', label: 'Chef', path: '/chefs' },
      { id: 'blog', label: 'Blog', path: '/blog' },
      { id: 'contact', label: 'Contact Us', path: '/contact' },
    ],
  },

  footer: {
    description: 'An atmospheric live-fire culinary sanctuary dedicated to heirloom sourdough, oak-charred steaks, and unforgettable evening dining.',
    newsletterTitle: 'Join the Chef’s Private Table',
    newsletterPlaceholder: 'Enter your email address...',
    newsletterBtnText: 'Join',
    lunchHours: '12:00 PM – 3:30 PM',
    dinnerHours: '5:30 PM – 1:00 AM',
    mapEmbedUrl: 'https://maps.google.com/maps?q=Multan,Punjab,Pakistan&t=&z=14&ie=UTF8&iwloc=&output=embed',
    mapBadgeTitle: 'Flavoro Multan Sanctuary',
    mapCoords: '30.1575° N, 71.5249° E',
    mapAddressDesc: '742 Evergreen Promenade, Culinary District, Multan. Located just off Gulgasht Avenue with direct private driveway access.',
    directionsBtnText: 'Open Google Maps',
    copyrightText: '© 2026 Flavoro Restaurant. All rights reserved.',
  },

  homeSections: {
    hero: {
      badgeText: 'Good Food, Good Mood',
      headlineLine1: 'Delicious Food',
      headlineLine2: 'Made with Love',
      subtitle: 'Experience the perfect blend of taste, quality, and happiness in every bite.',
      primaryBtnText: 'Order Now',
      secondaryBtnText: 'Book a Table',
      bgColor: '#070504',
      accentColor: '#FF5500',
      slides: [
        { title: 'Grilled Herb Chicken & Pasta', img: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1000&q=85' },
        { title: 'Flame-Seared Steak Platter', img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=85' },
        { title: 'Spiced Royal Biryani', img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=85' },
      ],
    },
    postHero: {
      categoriesHeading: 'Explore Categories',
      promoBadge: 'Special Offer',
      promoHeadlinePrefix: 'Get ',
      promoHighlight: '50% off',
      promoHeadlineSuffix: 'on Your Favourite Food!',
      promoCaption: "Good food brings people together, Don't miss out!",
      promoBtnText: 'Order with 50% OFF',
      promoImg: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85',
      promoBgColor: '#FF5500',
      trustItems: [
        { title: '100% Organic & Fresh', subtitle: 'Farm-to-table local sourcing' },
        { title: 'Master Culinary Chefs', subtitle: '800°F wood-fired hearth craft' },
        { title: 'Express 30-Min Delivery', subtitle: 'Hot to your doorstep' },
      ],
    },
    deals: {
      badgeText: 'Special Offers & Feasts',
      heading: 'Signature Combo Deals',
      subtitle: 'Handcrafted multi-course bundles designed for unforgettable shared meals.',
      bestsellersHeading: 'Popular Bestsellers',
      familyHeading: 'Family Bundles',
      viewAllBtnText: 'View All Offers',
      orderBtnText: 'Order Bundle',
      accentColor: '#FF5500',
      bestsellers: [
        { id: 'crunch-bucket-1', name: 'Crispy Chicken Bucket', price: 12.99, image: '/images/crunch/bestseller_bucket.jpg', badge: 'BESTSELLER', desc: 'Signature crispy golden bone-in chicken.' },
        { id: 'crunch-burger-1', name: 'Spicy Crunch Burger', price: 9.49, image: '/images/crunch/bestseller_burger.jpg', badge: 'BESTSELLER', desc: 'Fried breast, spicy slaw, pickles, brioche.' },
        { id: 'crunch-wings-1', name: 'Korean BBQ Wings', price: 11.49, image: '/images/crunch/bestseller_wings.jpg', badge: 'BESTSELLER', desc: 'Glazed with spicy Korean gochujang sauce.' },
        { id: 'crunch-tenders-1', name: 'Chicken Tenders', price: 8.99, image: '/images/crunch/bestseller_tenders.jpg', badge: 'BESTSELLER', desc: 'Hand-breaded whole white breast tenders.' },
      ],
    },
    specialDishes: {
      badgeText: 'Curated Selection',
      heading: 'Our Special Dishes',
      subtitle: 'Taste the Best of Our Artisanal Cuisine',
      viewMenuBtnText: 'Explore Full Menu',
      addBtnText: 'Add to Order',
      accentColor: '#FF5500',
    },
    specialMenu: {
      badgeText: 'Chef Spotlight',
      heading: 'Our Special Menu',
      headline: 'Taste the Best',
      subtitle: 'Fresh ingredients. Authentic flavors. Unforgettable taste.',
      orderBtnText: 'Order This Dish',
      accentColor: '#FF5500',
      bgImageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80',
    },
    homeAbout: {
      badgeText: '~ Our Heritage & Passion ~',
      heading: 'Where Time-Honored Fire Meets Flavors & Memories',
      description: 'Founded on the belief that extraordinary dining stems from wood-fired passion, artisanal integrity, and unforgettable moments shared around the table.',
      primaryBtnText: 'Discover Our Full Story',
      secondaryBtnText: 'Reserve a Dining Table',
      imageUrl: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=85',
      sealText: 'EST. 2011 • 15 Years of Craft',
      quoteText: 'Cooking is not a formula — it is an act of love, natural flame, and unyielding reverence for every ingredient that enters our kitchen.',
      quoteAuthor: 'Matteo Moretti',
      quoteRole: 'Executive Culinary Director',
      stat1Value: '15+',
      stat1Label: 'Years of Culinary Mastery',
      stat2Value: '48hr',
      stat2Label: 'Natural Sourdough Ferment',
      accentColor: '#FF5500',
      pillars: [
        { num: '01', title: '48-Hour Sourdough Fermentation', desc: 'Nurtured daily from natural sourdough starters for extraordinary honeycomb airiness.', tag: 'Slow Ferment' },
        { num: '02', title: '800°F Seasoned Oak Wood Hearth', desc: 'Stone ovens roar with natural oak and hickory flames, sealing in natural juices.', tag: 'Live Hearth' },
        { num: '03', title: '100% Certified Origin Ingredients', desc: 'Sun-ripened tomatoes, aged cheeses, and cold-pressed olive oil from trusted farms.', tag: 'Pure Provenance' },
        { num: '04', title: 'Handcrafted with Uncompromising Love', desc: 'Every dough, marinade, glaze, and pasta strand is prepared fresh each morning.', tag: 'Made with Love' },
      ],
    },
    brandStory: {
      badgeText: 'The Heritage of Flavoro',
      heading: 'A Story of Passion & Perfection',
      p1: 'At Flavoro, dining transcends the ordinary meal. Born from an uncompromising reverence for culinary craftsmanship and culinary heritage, each service is choreographed to awaken the senses.',
      p2: 'Every vintage poured, every dish presented, and every detail of our ambient candlelit room is sculpted to create indelible memories.',
      imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=80',
      accentColor: '#FF5500',
    },
    gallerySection: {
      badgeText: 'The Sanctuary',
      heading: 'Atmosphere & Dining Hall',
      subtitle: 'Step inside our warm candlelit rooms, open stone kitchen, and courtyard terrace.',
      seeMoreBtnText: 'See More Gallery',
      accentColor: '#FF5500',
      mediaItems: [
        { id: 'gal-1', title: 'The Grand Dining Hall', subtitle: 'Gilded chandeliers and warm candlelit tables', category: 'Dining Hall', type: 'image', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80' },
        { id: 'gal-2', title: 'Artisan Mixology Bar', subtitle: 'Hand-crafted mocktails and chilled infusions', category: 'Drinks', type: 'image', url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80' },
        { id: 'gal-3', title: 'Private Amber Salon', subtitle: 'Intimate velvet seating for families', category: 'Private Rooms', type: 'image', url: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80' },
        { id: 'gal-4', title: 'Live Flame Grilling', subtitle: 'Charcoal-seared steaks at 800°F', category: 'Kitchen', type: 'image', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80' },
        { id: 'gal-5', title: 'Prime Steak Presentation', subtitle: 'Flame-kissed cuts served hot on slate', category: 'Dishes', type: 'image', url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80' },
        { id: 'gal-6', title: 'Evening Candlelit Terrace', subtitle: 'Warm amber courtyard dining', category: 'Dining Hall', type: 'image', url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80' },
      ],
    },
    reservationBanner: {
      badgeText: 'Curated Dining Experience',
      heading: 'Reserve Your Table Today',
      subtitle: "Whether it's a family dinner, business meeting, or special celebration, your table awaits.",
      btnText: 'Reserve Your Table',
      footnote: 'Complimentary valet parking & attentive table hospitality included with every dinner reservation.',
      bgImageUrl: '',
      accentColor: '#FF5500',
    },
    reviewsSection: {
      badgeText: 'Guest Sentiments',
      heading: 'What Our Guests Say',
      subtitle: 'Verified reflections from patrons who have experienced the magic of Flavoro.',
      giveReviewBtnText: 'Give Your Review',
      accentColor: '#FF5500',
      reviews: [
        {
          id: 1,
          name: 'Sophia Bennett',
          role: 'Private Collector',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          rating: 5,
          dishOrdered: 'Oak-Charred Filet & Truffle Pizza',
          review: 'An absolute masterclass in gastronomy. The oak-charred filet and warm hospitality left our entire anniversary party enchanted.',
        },
        {
          id: 2,
          name: 'David Sterling',
          role: 'Architecture Director',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
          rating: 5,
          dishOrdered: 'Charcoal Dry-Aged Ribeye',
          review: 'The design atmosphere is second to none. Warm candlelit rooms, rich oak fire aroma, and flawless service.',
        },
        {
          id: 3,
          name: 'Elena Rostova',
          role: 'Food Critic',
          avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
          rating: 5,
          dishOrdered: '48-Hour Sourdough Diavola',
          review: 'Chef Matteo’s truffle reduction and blistered sourdough crust are transcendent. Easily the benchmark dining experience in town.',
          offset: true,
        },
        {
          id: 4,
          name: 'Marcus Vance',
          role: 'Executive Partner',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
          rating: 5,
          dishOrdered: 'Grand Flavoro Feast Tasting',
          review: 'Hosted our quarterly partners’ dinner in the Private Salon. Impeccable timing and unforgettable wood-fired plates.',
          offset: true,
        },
      ],
    },
    faqSection: {
      badgeText: 'Guest Information & Inquiries',
      heading: 'Frequently Asked Questions',
      subtitle: 'Everything you need to know about our wood-fired hearth, table reservations, parking, and dining etiquette.',
      ctaBtnText: 'Book a Table',
      contactBtnText: 'Contact Concierge',
      accentColor: '#FF5500',
      faqs: [
        { q: 'What makes Flavoro wood-fired sourdough crust so unique?', a: 'We ferment our dough for 48 hours and bake it in our domed stone hearth at 800°F for just 90 seconds.' },
        { q: 'Do I need to reserve a table in advance?', a: 'Walk-in diners are welcome, though we recommend booking in advance for Friday to Sunday dinners.' },
        { q: 'Are your meats 100% Halal certified?', a: 'Yes, all poultry, beef, and lamb are 100% certified Halal from trusted local ethical farms.' },
        { q: 'Is valet parking available at Flavoro?', a: 'Yes, complimentary secure valet parking is provided directly at our entrance.' },
      ],
    },
  },

  pages: {
    menuPage: {
      heroBadge: 'Full Culinary Catalog',
      heroTitle: 'Artisan Fire & Flavor Menu',
      heroSubtitle: 'Browse our complete selection of charcoal steaks, wood-fired sourdough pizzas, fresh pasta, and desserts.',
      heroImg: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80',
      orderBtnText: 'Add to Cart',
      accentColor: '#FF5500',
      customDishes: [],
      dishOverrides: {},
      hiddenDishIds: [],
    },
    offersPage: {
      heroBadge: 'Exclusive Savings & Combo Bundles',
      heroTitle: 'Special Offers & Family Feasts',
      heroSubtitle: 'Handpicked value bundles, weekend promo codes, and celebratory dining packages.',
      heroImg: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1400&q=80',
      vipBadge: 'Flavoro Royalty Club',
      vipTitle: 'Private Dining & Priority Concierge Access',
      vipDesc: 'Guaranteed table reservations at any hour, seasonal tasting invitations, and priority delivery service.',
      vipBtnText: 'Reserve VIP Table',
      accentColor: '#FF5500',
      bundles: [
        {
          id: 'bundle-family-feast',
          name: 'The Grand Wood-Fired Feast',
          originalPrice: '$78',
          discountPrice: '$49',
          usd: 49,
          serves: 'Serves 4 - 5 Diners',
          savings: 'Save $29 (37% OFF)',
          badge: '👑 Most Popular Family Pack',
          img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
          includes: [
            '2 Large Wood-Fired Artisan Pizzas (Choice of any)',
            '1 Platter of Charcoal Herb-Crusted Chicken & Fries',
            '1 Large Crispy Garden Truffle Salad',
            '4 Artisanal Citrus Spritz Beverages',
          ],
        },
        {
          id: 'bundle-date-night',
          name: 'Duo Romance Tasting Set',
          originalPrice: '$54',
          discountPrice: '$36',
          usd: 36,
          serves: 'Crafted for 2 Diners',
          savings: 'Save $18 (33% OFF)',
          badge: '✨ Romantic Date Night',
          img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
          includes: [
            '1 Truffle Funghi or Diavola Artisan Pizza',
            '1 Handmade Fettuccine al Tartufo Pasta',
            '2 Glasses of Sparkling Blood Orange Shrub',
            '1 Warm Belgian Chocolate Lava Cake with Gelato',
          ],
        },
        {
          id: 'bundle-carnivore-royale',
          name: 'Royal Charcoal Meat Platter',
          originalPrice: '$68',
          discountPrice: '$45',
          usd: 45,
          serves: 'Serves 2 - 3 Diners',
          savings: 'Save $23 (34% OFF)',
          badge: '🔥 Meat Lover Signature',
          img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
          includes: [
            'Charcoal-Grilled Prime Angus Ribeye Strips',
            'Smoked Spiced Lamb Cutlets with Chimichurri',
            'Wood-Roasted Bone Marrow & Garlic Sourdough',
            'Truffle Parmigiano Hand-Cut Fries',
          ],
        },
      ],
    },
    aboutPage: {
      heroBadge: 'Established 2011 • Multan',
      heroTitle: 'The Flavoro Heritage Story',
      heroSubtitle: 'From a humble brick hearth to Multan’s premier live-fire culinary destination.',
      heroImg: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80',
      foundersHeading: 'Meet Our Founders',
      founders: [
        { name: 'Malik Usman', role: 'Founder & Proprietor', bio: 'Visionary restaurateur dedicated to bringing authentic wood-fired culinary excellence and warm Multani hospitality together.', img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=500&q=80' },
        { name: 'Elena Moretti', role: 'Co-Founder & General Manager', bio: 'Over 15 years shaping fine dining hospitality, guest service culture, and seasonal menu curation.', img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80' },
      ],
      ctaHeading: 'Experience Our Warmth Tonight',
      ctaBtnText: 'Book Your Table',
    },
    chefsPage: {
      heroBadge: 'Culinary Artisans',
      heroTitle: 'Master Executive Chefs',
      heroSubtitle: 'The passionate craftsmen behind every flame-seared steak and wood-fired crust.',
      heroImg: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1400&q=80',
      spotlightName: 'Chef Matteo Moretti',
      spotlightRole: 'Executive Head Chef',
      spotlightBio: 'Trained in Naples and Milan, Chef Matteo brings 18 years of mastery over live-fire oak ovens, dry-aged meats, and handmade pasta.',
      spotlightImg: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=80',
      bookBtnText: 'Book Chef’s Counter',
      team: [
        { name: 'Isabella Rossi', role: 'Head of Artisan Patisserie & Sourdough', heritage: 'Florence, Italy', experience: '14 Years in Fine Dining', bio: 'Pioneered our 48-hour cold fermentation process.', signature: 'Sourdough Bomboloni al Pistacchio', signaturePrice: '$14', image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=80' },
        { name: 'Tariq Al-Mansoor', role: 'Master of Charcoal Embers & Heritage Grills', heritage: 'Beirut & Multan', experience: '18 Years Smoke & Flame Craft', bio: 'Master of live-fire temperature control and dry-aged ribeye.', signature: 'Smoked Prime Ribeye with Bone Marrow Glaze', signaturePrice: '$38', image: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=600&q=80' },
        { name: 'Marco Vieri', role: 'Head Sommelier & Mixology Director', heritage: 'Milan, Italy', experience: '12 Years Cellar & Infusion Master', bio: 'Curates fermented botanicals and sparkling fruit infusions.', signature: 'Smoked Blood Orange Botanical Elixir', signaturePrice: '$12', image: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=600&q=80' },
      ],
    },
    galleryPage: {
      heroBadge: 'Visual Showcase',
      heroTitle: 'Atmosphere, Fire & Plates',
      heroSubtitle: 'Explore high-resolution photography of our dining hall and open fire kitchen.',
      heroImg: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80',
      ctaBtnText: 'Reserve Experience',
    },
    blogPage: {
      heroBadge: 'Culinary Journal',
      heroTitle: 'Stories From The Hearth',
      heroSubtitle: 'Chef secrets, sourdough fermentation guides, seasonal recipes, and restaurant announcements.',
      heroImg: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80',
      articles: [
        { id: 'art-1', title: 'The Secret Behind Our 48-Hour Sourdough Crust', category: 'Craft & Technique', date: 'Nov 2026', author: 'Chef Matteo', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80', excerpt: 'Discover why slow cold fermentation creates an airy honeycomb texture and unmistakable roasted aroma.' },
        { id: 'art-2', title: 'Why Seasoned Oak Wood Changes Steak Flavor Forever', category: 'Live Fire', date: 'Oct 2026', author: 'Malik Usman', img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80', excerpt: 'How cooking over natural hardwood embers seals juices and infuses subtle smoky complexity.' },
      ],
    },
    contactPage: {
      heroBadge: 'Concierge & Reservations',
      heroTitle: 'Visit or Contact Flavoro',
      heroSubtitle: 'Reach out for private event bookings, VIP seating, feedback, or express delivery inquiries.',
      heroImg: 'https://images.unsplash.com/photo-1525610553991-2bede1a236e2?auto=format&fit=crop&w=1400&q=80',
      formHeading: 'Send a Direct Message',
      submitBtnText: 'Send Message',
      faqHeading: 'Frequently Asked Questions',
    },
    detailPages: {
      dishOrderBtnText: 'Add to Order',
      dishBackBtnText: 'Back to Menu',
      bundleOrderBtnText: 'Add Bundle to Cart',
      bundleBackBtnText: 'Back to Offers',
    },
  },
};

export const getWebsiteCMS = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CMS);
    if (!raw) return INITIAL_CMS;
    return deepMergeCMS(INITIAL_CMS, JSON.parse(raw));
  } catch {
    return INITIAL_CMS;
  }
};

export const saveWebsiteCMS = (newCMS) => {
  const current = getWebsiteCMS();
  // Save previous state in Undo History stack (last 10 versions)
  try {
    const histRaw = localStorage.getItem(STORAGE_KEYS.CMS_HISTORY);
    const hist = histRaw ? JSON.parse(histRaw) : [];
    hist.unshift(current);
    localStorage.setItem(STORAGE_KEYS.CMS_HISTORY, JSON.stringify(hist.slice(0, 10)));
  } catch (e) {}

  // Merge incoming complete CMS state onto INITIAL_CMS defaults so deleted keys/array items are NEVER resurrected
  const updated = deepMergeCMS(INITIAL_CMS, { ...newCMS, updatedAt: new Date().toISOString() });
  localStorage.setItem(STORAGE_KEYS.CMS, JSON.stringify(updated));
  notifyListeners('CMS_UPDATED', updated);
  pushToSyncServer('/api/cms', updated);
  return updated;
};

export const getCmsUndoCount = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CMS_HISTORY);
    return raw ? JSON.parse(raw).length : 0;
  } catch {
    return 0;
  }
};

export const undoWebsiteCMS = () => {
  try {
    const histRaw = localStorage.getItem(STORAGE_KEYS.CMS_HISTORY);
    const hist = histRaw ? JSON.parse(histRaw) : [];
    if (hist.length === 0) return getWebsiteCMS();
    const prev = hist.shift();
    localStorage.setItem(STORAGE_KEYS.CMS_HISTORY, JSON.stringify(hist));
    localStorage.setItem(STORAGE_KEYS.CMS, JSON.stringify(prev));
    notifyListeners('CMS_UPDATED', prev);
    pushToSyncServer('/api/cms', prev);
    return prev;
  } catch {
    return getWebsiteCMS();
  }
};

export const resetWebsiteCMS = () => {
  localStorage.setItem(STORAGE_KEYS.CMS, JSON.stringify(INITIAL_CMS));
  notifyListeners('CMS_UPDATED', INITIAL_CMS);
  pushToSyncServer('/api/cms', INITIAL_CMS);
  return INITIAL_CMS;
};

// =============================================================================
// 11. COMPLETE STAFF ATTENDANCE, WORK TIME, SALARY & SERVER BEHAVIOR
// =============================================================================

export const INITIAL_PAYROLL = [
  { id: 'staff-0', name: 'Malik Usman', role: 'Owner', postTitle: 'Restaurant Owner', salaryType: 'monthly', baseRate: 5000, overtimeBonus: 0, leaveDeduction: 0, advances: 0, tipShare: 0, isPaid: true, shiftStart: '12:00 PM', shiftEnd: '12:00 AM', breakMins: 30 },
  { id: 'staff-1', name: 'Elena Moretti', role: 'Manager', postTitle: 'Floor Manager', salaryType: 'monthly', baseRate: 2800, overtimeBonus: 150, leaveDeduction: 0, advances: 100, tipShare: 240, isPaid: false, shiftStart: '12:00 PM', shiftEnd: '10:30 PM', breakMins: 45 },
  { id: 'staff-2', name: 'Matteo Moretti', role: 'Chef', postTitle: 'Executive Head Chef', salaryType: 'monthly', baseRate: 2400, overtimeBonus: 200, leaveDeduction: 0, advances: 0, tipShare: 210, isPaid: false, shiftStart: '11:30 AM', shiftEnd: '11:00 PM', breakMins: 45 },
  { id: 'staff-3', name: 'Marco Vieri', role: 'Staff', postTitle: 'Senior Waiter / Server', salaryType: 'monthly', baseRate: 1600, overtimeBonus: 80, leaveDeduction: 0, advances: 50, tipShare: 180, isPaid: false, shiftStart: '12:00 PM', shiftEnd: '10:00 PM', breakMins: 30 },
  { id: 'staff-4', name: 'Sofia Al-Rashid', role: 'Reception', postTitle: 'Reception & Hostess', salaryType: 'monthly', baseRate: 1400, overtimeBonus: 60, leaveDeduction: 0, advances: 0, tipShare: 310, isPaid: false, shiftStart: '12:00 PM', shiftEnd: '10:00 PM', breakMins: 30 },
  { id: 'staff-5', name: 'Ali Raza', role: 'Staff', postTitle: 'Delivery Rider', salaryType: 'monthly', baseRate: 1100, overtimeBonus: 120, leaveDeduction: 0, advances: 0, tipShare: 260, isPaid: false, shiftStart: '12:30 PM', shiftEnd: '11:30 PM', breakMins: 30 },
];

export const getStaffDirectory = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STAFF_DIRECTORY);
    return raw ? JSON.parse(raw) : [...STAFF_PROFILES, ...DEFAULT_RIDERS];
  } catch {
    return [...STAFF_PROFILES, ...DEFAULT_RIDERS];
  }
};

export const saveStaffMember = (memberData) => {
  const list = getStaffDirectory();
  const exists = list.some((s) => s.id === memberData.id);
  const updated = exists
    ? list.map((s) => (s.id === memberData.id ? { ...s, ...memberData } : s))
    : [
        ...list,
        {
          id: `staff-${Date.now().toString().slice(-4)}`,
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          color: '#FF5500',
          ...memberData,
        },
      ];
  localStorage.setItem(STORAGE_KEYS.STAFF_DIRECTORY, JSON.stringify(updated));
  notifyListeners('STAFF_DIRECTORY_UPDATED', updated);
  pushToSyncServer('/api/staff', updated);
  return updated;
};

export const deleteStaffMember = (staffId) => {
  const updated = getStaffDirectory().filter((s) => s.id !== staffId);
  localStorage.setItem(STORAGE_KEYS.STAFF_DIRECTORY, JSON.stringify(updated));
  notifyListeners('STAFF_DIRECTORY_UPDATED', updated);
  pushToSyncServer('/api/staff', updated);
  return updated;
};

export const getAttendanceRecords = () => {
  const today = new Date().toISOString().split('T')[0];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    if (raw) return JSON.parse(raw);
    return [
      { id: 'att-0', staffId: 'staff-0', staffName: 'Malik Usman', role: 'Owner', date: today, status: 'present', checkIn: '12:00 PM', checkOut: '11:30 PM', hoursWorked: 11.5, overtimeHours: 1.5, note: 'Supervising lunch & dinner' },
      { id: 'att-1', staffId: 'staff-1', staffName: 'Elena Moretti', role: 'Manager', date: today, status: 'present', checkIn: '11:45 AM', checkOut: '10:15 PM', hoursWorked: 10.5, overtimeHours: 0.5, note: 'On time' },
      { id: 'att-2', staffId: 'staff-2', staffName: 'Matteo Moretti', role: 'Chef', date: today, status: 'present', checkIn: '11:30 AM', checkOut: '11:00 PM', hoursWorked: 11.5, overtimeHours: 1.0, note: 'Evening grill prep' },
      { id: 'att-3', staffId: 'staff-3', staffName: 'Marco Vieri', role: 'Staff', date: today, status: 'late', checkIn: '12:35 PM', checkOut: '10:00 PM', hoursWorked: 9.4, overtimeHours: 0, note: '35 min late arrival' },
      { id: 'att-4', staffId: 'staff-4', staffName: 'Sofia Al-Rashid', role: 'Reception', date: today, status: 'present', checkIn: '11:55 AM', checkOut: '10:00 PM', hoursWorked: 10.0, overtimeHours: 0, note: 'Handling VIP reservations' },
    ];
  } catch {
    return [];
  }
};

export const markStaffAttendance = (staffId, date, updates) => {
  const records = getAttendanceRecords();
  const dir = getStaffDirectory();
  const staff = dir.find((s) => s.id === staffId) || STAFF_PROFILES.find((s) => s.id === staffId);
  const existingIdx = records.findIndex((r) => r.staffId === staffId && r.date === date);

  let updated;
  if (existingIdx >= 0) {
    updated = records.map((r, i) => (i === existingIdx ? { ...r, ...updates } : r));
  } else {
    updated = [
      {
        id: `att-${Date.now().toString().slice(-4)}`,
        staffId,
        staffName: staff?.name || 'Staff',
        role: staff?.role || 'Staff',
        date,
        status: 'present',
        checkIn: '12:00 PM',
        checkOut: '',
        hoursWorked: 8,
        overtimeHours: 0,
        note: '',
        ...updates,
      },
      ...records,
    ];
  }
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(updated));
  notifyListeners('ATTENDANCE_UPDATED', updated);
  return updated;
};

export const deleteAttendanceRecord = (staffId, date) => {
  const updated = getAttendanceRecords().filter((r) => !(r.staffId === staffId && r.date === date));
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(updated));
  notifyListeners('ATTENDANCE_UPDATED', updated);
  return updated;
};

export const getStaffBehaviorLogs = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BEHAVIOR);
    if (raw) return JSON.parse(raw);
    return [
      {
        id: 'beh-1',
        staffId: 'staff-3',
        staffName: 'Marco Vieri',
        role: 'Staff',
        hospitalityScore: 5,
        speedScore: 4,
        disciplineScore: 4,
        tablesServed: 24,
        date: new Date().toISOString().split('T')[0],
        note: 'Very polite with family tables, clearly communicated spicy notes verbally to chef without delays.',
        evaluatedBy: 'Malik Usman (Owner)',
      },
      {
        id: 'beh-2',
        staffId: 'staff-4',
        staffName: 'Sofia Al-Rashid',
        role: 'Reception',
        hospitalityScore: 5,
        speedScore: 5,
        disciplineScore: 5,
        tablesServed: 19,
        date: new Date().toISOString().split('T')[0],
        note: 'Excellent greeting at reception desk, seated VIP party promptly and handled phone bookings smoothly.',
        evaluatedBy: 'Elena Moretti (Manager)',
      },
      {
        id: 'beh-3',
        staffId: 'staff-2',
        staffName: 'Matteo Moretti',
        role: 'Chef',
        hospitalityScore: 4,
        speedScore: 5,
        disciplineScore: 5,
        tablesServed: 43,
        date: new Date().toISOString().split('T')[0],
        note: 'Zero delays on BBQ & sourdough tickets; kitchen spotless during rush hour.',
        evaluatedBy: 'Malik Usman (Owner)',
      },
    ];
  } catch {
    return [];
  }
};

export const addStaffBehaviorLog = (entry) => {
  const current = getStaffBehaviorLogs();
  const newEntry = {
    id: `beh-${Date.now().toString().slice(-4)}`,
    date: new Date().toISOString().split('T')[0],
    hospitalityScore: 5,
    speedScore: 5,
    disciplineScore: 5,
    tablesServed: 0,
    ...entry,
  };
  const updated = [newEntry, ...current];
  localStorage.setItem(STORAGE_KEYS.BEHAVIOR, JSON.stringify(updated));
  notifyListeners('BEHAVIOR_UPDATED', updated);
  return updated;
};

export const editStaffBehaviorLog = (logId, updates) => {
  const updated = getStaffBehaviorLogs().map((l) => (l.id === logId ? { ...l, ...updates } : l));
  localStorage.setItem(STORAGE_KEYS.BEHAVIOR, JSON.stringify(updated));
  notifyListeners('BEHAVIOR_UPDATED', updated);
  return updated;
};

export const deleteStaffBehaviorLog = (logId) => {
  const updated = getStaffBehaviorLogs().filter((l) => l.id !== logId);
  localStorage.setItem(STORAGE_KEYS.BEHAVIOR, JSON.stringify(updated));
  notifyListeners('BEHAVIOR_UPDATED', updated);
  return updated;
};

export const getStaffPayroll = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PAYROLL);
    return raw ? JSON.parse(raw) : INITIAL_PAYROLL;
  } catch {
    return INITIAL_PAYROLL;
  }
};

export const saveStaffPayroll = (payrollList) => {
  localStorage.setItem(STORAGE_KEYS.PAYROLL, JSON.stringify(payrollList));
  notifyListeners('PAYROLL_UPDATED', payrollList);
  return payrollList;
};

export const updateStaffPayrollRecord = (staffId, updates) => {
  const list = getStaffPayroll();
  const exists = list.some((p) => p.id === staffId);
  const updated = exists
    ? list.map((p) => (p.id === staffId ? { ...p, ...updates } : p))
    : [...list, { id: staffId, baseRate: 1500, overtimeBonus: 0, leaveDeduction: 0, advances: 0, tipShare: 0, isPaid: false, shiftStart: '12:00 PM', shiftEnd: '10:00 PM', breakMins: 30, ...updates }];
  return saveStaffPayroll(updated);
};

export const deleteStaffPayrollRecord = (staffId) => {
  const updated = getStaffPayroll().filter((p) => p.id !== staffId);
  return saveStaffPayroll(updated);
};

// =============================================================================
// 12. EXPENSES & SALES ANALYTICS ENGINE
// =============================================================================

export const INITIAL_EXPENSES = [
  { id: 'exp-1', title: 'Fresh Chicken, Mutton & Spices Wholesale', category: 'Food & Ingredients', amount: 42.00, date: new Date().toISOString().split('T')[0] },
  { id: 'exp-2', title: 'Koyla Charcoal & Oak Firewood Stock', category: 'Kitchen Fuel', amount: 18.00, date: new Date().toISOString().split('T')[0] },
  { id: 'exp-3', title: 'Utilities & Gas Daily Provision', category: 'Utilities', amount: 22.00, date: new Date().toISOString().split('T')[0] },
  { id: 'exp-4', title: 'Takeaway Boxes, Foil & Bags', category: 'Packaging', amount: 12.00, date: new Date().toISOString().split('T')[0] },
];

export const getDishCosts = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DISH_COSTS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const saveDishCost = (dishName, unitCost) => {
  const current = getDishCosts();
  const updated = { ...current, [dishName]: Math.max(0, Number(unitCost) || 0) };
  localStorage.setItem(STORAGE_KEYS.DISH_COSTS, JSON.stringify(updated));
  notifyListeners('DISH_COSTS_UPDATED', updated);
  return updated;
};

export const getExpenses = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    return raw ? JSON.parse(raw) : INITIAL_EXPENSES;
  } catch {
    return INITIAL_EXPENSES;
  }
};

export const addExpense = (expenseData) => {
  const current = getExpenses();
  const newExp = {
    id: `exp-${Date.now().toString().slice(-4)}`,
    title: expenseData.title || 'General Expense',
    category: expenseData.category || 'Operations',
    amount: Number(expenseData.amount) || 0,
    date: expenseData.date || new Date().toISOString().split('T')[0],
  };
  const updated = [newExp, ...current];
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(updated));
  notifyListeners('EXPENSES_UPDATED', updated);
  return updated;
};

export const deleteExpense = (expenseId) => {
  const updated = getExpenses().filter((e) => e.id !== expenseId);
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(updated));
  notifyListeners('EXPENSES_UPDATED', updated);
  return updated;
};

export const editExpense = (expenseId, updates) => {
  const updated = getExpenses().map((e) =>
    e.id === expenseId ? { ...e, ...updates, amount: Number(updates.amount ?? e.amount) } : e
  );
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(updated));
  notifyListeners('EXPENSES_UPDATED', updated);
  return updated;
};

export const computeSalesAnalytics = (
  orders = [],
  reservations = [],
  expenses = [],
  dishCosts = getDishCosts(),
  staffPayroll = []
) => {
  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const onlineOrders = validOrders.filter((o) => o.type && o.type.startsWith('online'));
  const physicalOrders = validOrders.filter((o) => o.type === 'dine_in' || o.type === 'counter_pos');
  const completedOrders = orders.filter((o) => normalizeOrderStage(o.status) === 'completed');
  const activeOrders = orders.filter((o) => normalizeOrderStage(o.status) !== 'completed' && o.status !== 'cancelled');
  const cancelledOrders = orders.filter((o) => o.status === 'cancelled');

  const grossRevenue = validOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const onlineRevenue = onlineOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const physicalRevenue = physicalOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const totalDiscounts = validOrders.reduce((s, o) => s + Number(o.discount || 0), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);

  const getItemUnitCost = (it) => {
    const key = it.name || it.id;
    if (dishCosts && dishCosts[key] !== undefined) return Number(dishCosts[key]);
    // Standard restaurant benchmark default: 35% ingredient cost (65% gross margin) until customized
    return Math.round(Number(it.price || 0) * 0.35 * 100) / 100;
  };

  let totalFoodCost = 0;
  const orderFinancials = {};

  // Itemized breakdown of every product/dish customers bought with Revenue & Profit Margin
  const productMap = {};
  validOrders.forEach((ord) => {
    const isOnline = ord.type && ord.type.startsWith('online');
    let ordFoodCost = 0;

    (ord.items || []).forEach((it) => {
      const key = it.name || it.id;
      const unitPrice = Number(it.price || 0);
      const unitCost = getItemUnitCost(it);
      const q = Number(it.qty || 1);
      const lineRev = q * unitPrice;
      const lineCost = q * unitCost;
      ordFoodCost += lineCost;

      if (!productMap[key]) {
        productMap[key] = {
          name: key,
          unitPrice,
          unitCost,
          onlineQty: 0,
          physicalQty: 0,
          totalQty: 0,
          revenue: 0,
          totalCost: 0,
          profit: 0,
          marginPct: 0,
        };
      }
      if (isOnline) productMap[key].onlineQty += q;
      else productMap[key].physicalQty += q;
      productMap[key].totalQty += q;
      productMap[key].revenue += lineRev;
      productMap[key].totalCost += lineCost;
      productMap[key].profit = productMap[key].revenue - productMap[key].totalCost;
      productMap[key].marginPct =
        productMap[key].revenue > 0
          ? Math.round((productMap[key].profit / productMap[key].revenue) * 1000) / 10
          : 0;
    });

    totalFoodCost += ordFoodCost;
    const ordRev = Number(ord.total || 0);
    const ordProfit = ordRev - ordFoodCost;
    orderFinancials[ord.id] = {
      revenue: ordRev,
      foodCost: ordFoodCost,
      profit: ordProfit,
      marginPct: ordRev > 0 ? Math.round((ordProfit / ordRev) * 1000) / 10 : 0,
    };
  });

  const grossProfit = grossRevenue - totalFoodCost;
  const grossMarginPct = grossRevenue > 0 ? Math.round((grossProfit / grossRevenue) * 1000) / 10 : 0;
  const netProfit = grossProfit - totalExpenses;
  const netMarginPct = grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 1000) / 10 : 0;

  const totalPayrollDue = (staffPayroll || []).reduce(
    (sum, p) =>
      sum +
      (Number(p.baseRate || 0) +
        Number(p.overtimeBonus || 0) +
        Number(p.tipShare || 0) -
        Number(p.leaveDeduction || 0) -
        Number(p.advances || 0)),
    0
  );

  const channels = [
    { id: 'online_delivery', label: 'Online Delivery' },
    { id: 'online_pickup', label: 'Online Pickup' },
    { id: 'dine_in', label: 'Dine-In Tables' },
    { id: 'counter_pos', label: 'Counter Takeaway' },
  ].map((ch) => {
    const chOrders = validOrders.filter((o) => o.type === ch.id);
    const rev = chOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const cost = chOrders.reduce((s, o) => s + (orderFinancials[o.id]?.foodCost || 0), 0);
    const profit = rev - cost;
    return {
      ...ch,
      count: chOrders.length,
      revenue: rev,
      cost,
      profit,
      marginPct: rev > 0 ? Math.round((profit / rev) * 1000) / 10 : 0,
    };
  });

  const productsSold = Object.values(productMap).sort((a, b) => b.totalQty - a.totalQty || b.revenue - a.revenue);

  return {
    totalOrdersCount: orders.length,
    validOrdersCount: validOrders.length,
    onlineCount: onlineOrders.length,
    physicalCount: physicalOrders.length,
    completedCount: completedOrders.length,
    activeCount: activeOrders.length,
    cancelledCount: cancelledOrders.length,
    bookingsTotal: reservations.length,
    bookingsConfirmed: reservations.filter((r) => r.status === 'confirmed').length,
    bookingsSeated: reservations.filter((r) => r.status === 'seated').length,
    bookingsCompleted: reservations.filter((r) => r.status === 'completed').length,
    totalGuestsBooked: reservations.reduce((s, r) => s + Number(r.partySize || 2), 0),
    grossRevenue,
    onlineRevenue,
    physicalRevenue,
    totalDiscounts,
    totalFoodCost,
    grossProfit,
    grossMarginPct,
    totalExpenses,
    netProfit,
    netMarginPct,
    totalPayrollDue,
    channels,
    orderFinancials,
    avgTicket: validOrders.length > 0 ? grossRevenue / validOrders.length : 0,
    productsSold,
  };
};

// =============================================================================
// 12. OWNER GOVERNANCE SETTINGS, AUDIT LOG, PIN VAULT & BACKUP
// =============================================================================

export const DEFAULT_OWNER_SETTINGS = {
  acceptOnlineOrders: true,
  acceptTableBookings: true,
  dineInOpen: true,
  counterPosOpen: true,
  riderDispatchEnabled: true,
  emergencyLockdown: false,
  maintenanceNotice: 'We are temporarily overloaded in the kitchen. Online intake will resume shortly!',
  taxRate: 16,
  autoApplyGst: false,
  serviceChargeRate: 0,
  deliveryFee: 0,
  freeDeliveryAbove: 50,
  currencySymbol: '$',
  maxStaffDiscountPct: 10,
  requireOwnerApprovalOverAmount: 250,
  requireCancelReason: true,
  autoLockMinutes: 0,
  openTime: '12:00 PM',
  closeTime: '12:00 AM',
  ownerNotificationPhone: '+92 300 0000000',
  dailyRevenueTarget: 1500,
  dailyOrdersTarget: 30,
  ownerAnnouncement: '',
  ownerAnnouncementAt: '',
  prepTimeMinutes: 25,
  happyHourDiscountPct: 0,
  lowStockAlertThreshold: 5,
  overrideRequests: [],
  chargeTemplates: DEFAULT_CHARGE_TEMPLATES,
};

export const getOwnerSettings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OWNER_SETTINGS);
    return raw ? { ...DEFAULT_OWNER_SETTINGS, ...JSON.parse(raw) } : DEFAULT_OWNER_SETTINGS;
  } catch {
    return DEFAULT_OWNER_SETTINGS;
  }
};

export const saveOwnerSettings = (partial) => {
  const updated = { ...getOwnerSettings(), ...(partial || {}) };
  localStorage.setItem(STORAGE_KEYS.OWNER_SETTINGS, JSON.stringify(updated));
  notifyListeners('OWNER_SETTINGS_UPDATED', updated);
  pushToSyncServer('/api/owner-settings', updated);
  return updated;
};

export const resetOwnerSettings = () => {
  localStorage.setItem(STORAGE_KEYS.OWNER_SETTINGS, JSON.stringify(DEFAULT_OWNER_SETTINGS));
  notifyListeners('OWNER_SETTINGS_UPDATED', DEFAULT_OWNER_SETTINGS);
  pushToSyncServer('/api/owner-settings', DEFAULT_OWNER_SETTINGS);
  return DEFAULT_OWNER_SETTINGS;
};

export const getAuditLogs = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
    return [
      {
        id: 'aud-init-1',
        timestamp: new Date().toISOString(),
        actor: 'Malik Usman',
        role: 'Owner',
        category: 'security',
        action: 'Owner Control Center Initialized',
        detail: 'Master governance, PIN vault, and cross-URL sync active.',
      },
    ];
  } catch {
    return [];
  }
};

export const appendAuditLog = ({ actor = 'Malik Usman', role = 'Owner', category = 'system', action = '', detail = '' }) => {
  const current = getAuditLogs();
  const entry = {
    id: `aud-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actor,
    role,
    category,
    action,
    detail,
  };
  const updated = [entry, ...current].slice(0, 250);
  localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(updated));
  notifyListeners('AUDIT_LOG_UPDATED', updated);
  pushToSyncServer('/api/audit-logs', updated);
  return updated;
};

export const clearAuditLogs = () => {
  const updated = [];
  localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(updated));
  notifyListeners('AUDIT_LOG_UPDATED', updated);
  pushToSyncServer('/api/audit-logs', updated);
  return updated;
};

export const forceLogoutNonOwners = (actorName = 'Malik Usman') => {
  appendAuditLog({
    actor: actorName,
    role: 'Owner',
    category: 'security',
    action: 'Forced Terminal Lockout',
    detail: 'All non-owner staff sessions were locked remotely by Owner.',
  });
  notifyListeners('FORCE_STAFF_LOGOUT', { by: actorName, at: new Date().toISOString() });
  pushToSyncServer('/api/broadcast', {
    event: 'FORCE_STAFF_LOGOUT',
    payload: { by: actorName, at: new Date().toISOString() },
  });
};

export const exportFullRmsBackup = () => {
  return {
    exportedAt: new Date().toISOString(),
    app: 'Flavoro Enterprise RMS',
    orders: getOrders(),
    reservations: getReservations(),
    tablesCatalog: getTablesCatalog(),
    tablesState: getTablesState(),
    websiteCMS: getWebsiteCMS(),
    rolePermissions: getRolePermissions(),
    ownerSettings: getOwnerSettings(),
    staffDirectory: getStaffDirectory(),
    payroll: getStaffPayroll(),
    attendance: getAttendanceRecords(),
    behaviorLogs: getStaffBehaviorLogs(),
    expenses: getExpenses(),
    dishCosts: getDishCosts(),
    auditLogs: getAuditLogs(),
  };
};

export const importFullRmsBackup = (backup) => {
  if (!backup || typeof backup !== 'object') {
    throw new Error('Invalid RMS backup JSON.');
  }
  if (Array.isArray(backup.orders)) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(backup.orders));
    pushToSyncServer('/api/orders', backup.orders);
  }
  if (Array.isArray(backup.reservations)) {
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(backup.reservations));
    pushToSyncServer('/api/reservations', backup.reservations);
  }
  if (Array.isArray(backup.tablesCatalog)) {
    localStorage.setItem(STORAGE_KEYS.TABLES_CATALOG, JSON.stringify(backup.tablesCatalog));
  }
  if (backup.tablesState && typeof backup.tablesState === 'object') {
    localStorage.setItem(STORAGE_KEYS.TABLES_STATE, JSON.stringify(backup.tablesState));
  }
  if (backup.tablesCatalog || backup.tablesState) {
    pushToSyncServer('/api/tables', {
      catalog: getTablesCatalog(),
      state: getTablesState(),
    });
  }
  if (backup.websiteCMS && typeof backup.websiteCMS === 'object') {
    saveWebsiteCMS(backup.websiteCMS);
  }
  if (backup.rolePermissions && typeof backup.rolePermissions === 'object') {
    saveFullPermissions(backup.rolePermissions);
  }
  if (backup.ownerSettings && typeof backup.ownerSettings === 'object') {
    saveOwnerSettings(backup.ownerSettings);
  }
  if (Array.isArray(backup.staffDirectory)) {
    localStorage.setItem(STORAGE_KEYS.STAFF_DIRECTORY, JSON.stringify(backup.staffDirectory));
    pushToSyncServer('/api/staff', backup.staffDirectory);
  }
  if (Array.isArray(backup.payroll)) {
    localStorage.setItem(STORAGE_KEYS.PAYROLL, JSON.stringify(backup.payroll));
  }
  if (Array.isArray(backup.attendance)) {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(backup.attendance));
  }
  if (Array.isArray(backup.behaviorLogs)) {
    localStorage.setItem(STORAGE_KEYS.BEHAVIOR, JSON.stringify(backup.behaviorLogs));
  }
  if (Array.isArray(backup.expenses)) {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(backup.expenses));
  }
  if (backup.dishCosts && typeof backup.dishCosts === 'object') {
    localStorage.setItem(STORAGE_KEYS.DISH_COSTS, JSON.stringify(backup.dishCosts));
  }
  appendAuditLog({
    actor: 'Malik Usman',
    role: 'Owner',
    category: 'backup',
    action: 'Restored Full RMS Backup',
    detail: `Restored snapshot exported at ${backup.exportedAt || 'unknown date'}.`,
  });
  notifyListeners('STORAGE_SYNC', { key: 'flavoro_rms_restore' });
};

export const selectiveResetRms = (scope) => {
  if (scope === 'permissions') {
    saveFullPermissions(DEFAULT_ROLE_PERMISSIONS);
    appendAuditLog({ category: 'security', action: 'Reset Role Permissions', detail: 'Restored default subsystem and action guardrails.' });
  } else if (scope === 'owner_settings') {
    resetOwnerSettings();
    appendAuditLog({ category: 'settings', action: 'Reset Owner Rules', detail: 'Restored default tax, delivery, and storefront controls.' });
  } else if (scope === 'cms') {
    resetWebsiteCMS();
    appendAuditLog({ category: 'cms', action: 'Reset Website CMS', detail: 'Restored factory default website text, colors, and images.' });
  } else if (scope === 'orders') {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
    pushToSyncServer('/api/orders', []);
    notifyListeners('ORDER_UPDATED', {});
    appendAuditLog({ category: 'danger', action: 'Cleared All Orders', detail: 'Order history emptied by Owner.' });
  } else if (scope === 'reservations') {
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify([]));
    pushToSyncServer('/api/reservations', []);
    notifyListeners('RESERVATION_UPDATED', {});
    appendAuditLog({ category: 'danger', action: 'Cleared All Bookings', detail: 'Table reservations emptied by Owner.' });
  }
};

// =============================================================================
// 13. PRIVATE ADMIN RIDER PROFILES, PERFORMANCE METRICS & CUSTOMER REVIEWS
// =============================================================================

export const RIDER_POSITIVE_TAGS = [
  'Polite & Respectful',
  'Super Fast Arrival',
  'Food Hot & Intact',
  'Carried Exact Change',
  'Polite Phone Call',
  'Followed Instructions',
];

export const RIDER_NEGATIVE_TAGS = [
  'Late Arrival',
  'Spilled / Tilted Packaging',
  'Rude Tone',
  'Change Issue',
  'Did Not Call On Arrival',
];

const INITIAL_RIDER_REVIEWS = [
  {
    id: 'rrev-seed-1',
    orderId: 'ORD-8910',
    riderId: 'staff-5',
    riderName: 'Ali Raza',
    customerName: 'Ayesha Siddiqui',
    overallRating: 5,
    behaviorRating: 5,
    timingRating: 5,
    handlingRating: 5,
    communicationRating: 5,
    cashHandlingRating: 5,
    tags: ['Polite & Respectful', 'Super Fast Arrival', 'Food Hot & Intact', 'Carried Exact Change'],
    comment: 'Very respectful rider, arrived in 21 minutes with piping hot pizza and had exact Rs. change ready.',
    deliveryMinutes: 21,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'rrev-seed-2',
    orderId: 'ORD-8914',
    riderId: 'staff-5',
    riderName: 'Ali Raza',
    customerName: 'Faisal Rehman',
    overallRating: 5,
    behaviorRating: 5,
    timingRating: 4,
    handlingRating: 5,
    communicationRating: 5,
    cashHandlingRating: 5,
    tags: ['Polite & Respectful', 'Followed Instructions'],
    comment: 'Called gently at the gate instead of ringing the bell as requested. Very well mannered!',
    deliveryMinutes: 26,
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: 'rrev-seed-3',
    orderId: 'ORD-8918',
    riderId: 'staff-6',
    riderName: 'Usman Tariq',
    customerName: 'Sana Javed',
    overallRating: 5,
    behaviorRating: 5,
    timingRating: 5,
    handlingRating: 5,
    communicationRating: 4,
    cashHandlingRating: 5,
    tags: ['Super Fast Arrival', 'Food Hot & Intact'],
    comment: 'Delivered to Wapda Town super quickly, BBQ platter stayed hot inside thermal bag.',
    deliveryMinutes: 24,
    createdAt: new Date(Date.now() - 28800000).toISOString(),
  },
];

export const getRiderReviews = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RIDER_REVIEWS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : INITIAL_RIDER_REVIEWS;
    }
    return INITIAL_RIDER_REVIEWS;
  } catch {
    return INITIAL_RIDER_REVIEWS;
  }
};

export const submitRiderReview = (payload) => {
  const current = getRiderReviews();
  const duplicate = current.some((r) => r.orderId && payload.orderId && r.orderId === payload.orderId);
  if (duplicate) {
    return { success: false, message: 'You have already submitted a rider rating for this order.', reviews: current };
  }

  const entry = {
    id: `rrev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    orderId: payload.orderId,
    riderId: payload.riderId || 'staff-5',
    riderName: payload.riderName || 'Delivery Rider',
    customerName: payload.customerName || 'Verified Customer',
    overallRating: Math.min(5, Math.max(1, Number(payload.overallRating) || 5)),
    behaviorRating: Math.min(5, Math.max(1, Number(payload.behaviorRating) || 5)),
    timingRating: Math.min(5, Math.max(1, Number(payload.timingRating) || 5)),
    handlingRating: Math.min(5, Math.max(1, Number(payload.handlingRating) || 5)),
    communicationRating: Math.min(5, Math.max(1, Number(payload.communicationRating) || 5)),
    cashHandlingRating: Math.min(5, Math.max(1, Number(payload.cashHandlingRating) || 5)),
    tags: Array.isArray(payload.tags) ? payload.tags : [],
    comment: (payload.comment || '').trim(),
    tipNote: (payload.tipNote || '').trim(),
    deliveryMinutes: Number(payload.deliveryMinutes) || null,
    createdAt: new Date().toISOString(),
  };

  const updated = [entry, ...current];
  localStorage.setItem(STORAGE_KEYS.RIDER_REVIEWS, JSON.stringify(updated));
  notifyListeners('RIDER_REVIEWS_UPDATED', updated);
  pushToSyncServer('/api/rider-reviews', entry);

  if (payload.orderId) {
    editOrder(payload.orderId, {
      riderReviewSubmitted: true,
      riderReviewId: entry.id,
      riderRatingSummary: {
        overallRating: entry.overallRating,
        behaviorRating: entry.behaviorRating,
        timingRating: entry.timingRating,
      },
    });
  }

  appendAuditLog({
    actor: entry.customerName,
    role: 'Customer',
    category: 'orders',
    action: `Rated Rider ${entry.riderName} (${entry.overallRating}★)`,
    detail: `Order ${entry.orderId} • Behavior ${entry.behaviorRating}★, Timing ${entry.timingRating}★${entry.comment ? ` — "${entry.comment}"` : ''}`,
  });

  return { success: true, review: entry, reviews: updated };
};

export const deleteRiderReview = (reviewId) => {
  const updated = getRiderReviews().filter((r) => r.id !== reviewId);
  localStorage.setItem(STORAGE_KEYS.RIDER_REVIEWS, JSON.stringify(updated));
  notifyListeners('RIDER_REVIEWS_UPDATED', updated);
  pushToSyncServer('/api/rider-reviews', updated);
  return updated;
};

export const computeRiderStats = (riderId, orders = [], reviews = []) => {
  const riderOrders = orders.filter((o) => o.type === 'online_delivery' && o.assignedRiderId === riderId);
  const completed = riderOrders.filter((o) => normalizeOrderStage(o.status) === 'completed');
  const cancelled = riderOrders.filter((o) => normalizeOrderStage(o.status) === 'cancelled');
  const active = riderOrders.filter((o) => ['accepted', 'picked_up', 'on_the_way'].includes(normalizeOrderStage(o.status)));

  const timedDeliveries = completed
    .map((o) => {
      const start = o.timeline?.pickedUpAt || o.timeline?.acceptedAt || o.placedAt;
      const end = o.timeline?.deliveredAt;
      if (!start || !end) return null;
      const mins = Math.max(5, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000));
      return mins <= 180 ? mins : null;
    })
    .filter((v) => v !== null);

  const avgDeliveryMins =
    timedDeliveries.length > 0
      ? Math.round(timedDeliveries.reduce((s, m) => s + m, 0) / timedDeliveries.length)
      : 24;

  const onTimePct =
    timedDeliveries.length > 0
      ? Math.round((timedDeliveries.filter((m) => m <= 35).length / timedDeliveries.length) * 100)
      : 98;

  const codCollected = completed
    .filter((o) => inferPaymentStatus(o) === 'paid' && (o.paymentMethod || '').toLowerCase().includes('cash'))
    .reduce((s, o) => s + Number(o.total || 0), 0);

  const riderRevs = reviews.filter((r) => r.riderId === riderId);
  const avgField = (key) =>
    riderRevs.length > 0
      ? Number((riderRevs.reduce((s, r) => s + Number(r[key] || 5), 0) / riderRevs.length).toFixed(1))
      : 5.0;

  const tagCounts = {};
  riderRevs.forEach((r) => {
    (r.tags || []).forEach((t) => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    });
  });
  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return {
    totalAssigned: riderOrders.length,
    completedCount: completed.length,
    cancelledCount: cancelled.length,
    activeCount: active.length,
    avgDeliveryMins,
    onTimePct,
    codCollected,
    reviewsCount: riderRevs.length,
    overallAvg: avgField('overallRating'),
    behaviorAvg: avgField('behaviorRating'),
    timingAvg: avgField('timingRating'),
    handlingAvg: avgField('handlingRating'),
    communicationAvg: avgField('communicationRating'),
    cashHandlingAvg: avgField('cashHandlingRating'),
    topTags,
    reviews: riderRevs,
  };
};
