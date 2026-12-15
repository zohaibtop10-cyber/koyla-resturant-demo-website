/**
 * Flavoro Unified Real-Time Sync Hub & Media Server (Cross-URL Bridge)
 * 
 * Enables two completely separate URLs/domains:
 * - Public Website (e.g. http://localhost:3000 / https://publicwebsite.com)
 * - Restaurant Management System (e.g. http://localhost:3001 / https://restaurantsystemmanagement.com)
 * 
 * Provides:
 * - Real-time Server-Sent Events (SSE) & HTTP REST sync
 * - Native Drag & Drop Media Upload endpoint (POST /api/upload -> /uploads/:file)
 * - Automatic disk persistence (rms-sync-db.json) across restarts
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = process.env.SYNC_PORT || 5000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');
const DB_FILE = path.resolve(process.cwd(), 'rms-sync-db.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Load persisted state if present
let db = {
  orders: [],
  reservations: [],
  inventory: {},
  tablesCatalog: null,
  tablesState: {},
  websiteCMS: {},
  rolePermissions: {},
  staffDirectory: null,
  ownerSettings: {},
  auditLogs: [],
  riderReviews: [],
};

try {
  if (fs.existsSync(DB_FILE)) {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    if (raw) {
      db = { ...db, ...JSON.parse(raw) };
    }
  }
} catch (e) {
  console.warn('Could not load rms-sync-db.json, starting fresh.');
}

const persistDB = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (e) {}
};

// Connected SSE clients
const sseClients = new Set();

const broadcast = (event, payload) => {
  const data = JSON.stringify({ event, payload });
  sseClients.forEach((client) => {
    try {
      client.write(`event: rms_sync\ndata: ${data}\n\n`);
    } catch (e) {
      sseClients.delete(client);
    }
  });
};

const sendJson = (res, statusCode, body) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
};

const MIME_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
};

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  // Healthcheck
  if (url.pathname === '/health') {
    return sendJson(res, 200, { status: 'ok', uptime: process.uptime(), clients: sseClients.size });
  }

  // Serve uploaded images & videos
  if (req.method === 'GET' && url.pathname.startsWith('/uploads/')) {
    const safeName = path.basename(decodeURIComponent(url.pathname.replace('/uploads/', '')));
    const filePath = path.join(UPLOADS_DIR, safeName);
    if (!fs.existsSync(filePath)) {
      return sendJson(res, 404, { error: 'File not found' });
    }
    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_MAP[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=31536000',
    });
    return fs.createReadStream(filePath).pipe(res);
  }

  // Real-Time Server-Sent Events (SSE) Stream
  if (url.pathname === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });
    res.write('retry: 3000\n\n');
    sseClients.add(res);

    req.on('close', () => {
      sseClients.delete(res);
    });
    return;
  }

  // Helper to read JSON request body (supports up to ~40MB media uploads)
  const readBody = (callback) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf8');
        const parsed = body ? JSON.parse(body) : {};
        callback(parsed);
      } catch (err) {
        sendJson(res, 400, { error: 'Invalid JSON body' });
      }
    });
  };

  // Media Upload Endpoint (Drag & Drop Images & Videos)
  if (url.pathname === '/api/upload' && req.method === 'POST') {
    return readBody((data) => {
      try {
        const { filename = 'media.png', base64 = '' } = data;
        if (!base64) return sendJson(res, 400, { error: 'Missing file payload' });
        const cleanBase64 = base64.includes(',') ? base64.split(',')[1] : base64;
        const buffer = Buffer.from(cleanBase64, 'base64');
        const safeOriginal = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
        const finalName = `${Date.now()}_${safeOriginal}`;
        fs.writeFileSync(path.join(UPLOADS_DIR, finalName), buffer);
        const fileUrl = `http://localhost:${PORT}/uploads/${finalName}`;
        return sendJson(res, 200, { success: true, url: fileUrl, filename: finalName });
      } catch (err) {
        return sendJson(res, 500, { error: 'Failed to save uploaded media' });
      }
    });
  }

  // Orders Endpoints (Create, Read, Update Status, Edit, Delete)
  if (url.pathname === '/api/orders') {
    if (req.method === 'GET') {
      return sendJson(res, 200, db.orders);
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        if (data.action === 'update_status') {
          db.orders = db.orders.map((o) =>
            o.id === data.orderId
              ? { ...o, ...(data.meta || {}), status: data.status }
              : o
          );
          persistDB();
          broadcast('ORDER_UPDATED', { orderId: data.orderId, status: data.status, meta: data.meta || {} });
          return sendJson(res, 200, { success: true });
        }
        if (data.action === 'edit_order') {
          db.orders = db.orders.map((o) => (o.id === data.order.id ? data.order : o));
          persistDB();
          broadcast('ORDER_EDITED', data.order);
          return sendJson(res, 200, { success: true });
        }
        if (data.action === 'delete_order') {
          db.orders = db.orders.filter((o) => o.id !== data.orderId);
          persistDB();
          broadcast('ORDER_DELETED', { orderId: data.orderId });
          return sendJson(res, 200, { success: true });
        }
        db.orders = [data, ...db.orders.filter((o) => o.id !== data.id)];
        persistDB();
        broadcast('NEW_ORDER', data);
        return sendJson(res, 201, { success: true, order: data });
      });
    }
  }

  // Reservations Endpoints (Create, Read, Update Status, Edit, Delete)
  if (url.pathname === '/api/reservations') {
    if (req.method === 'GET') {
      return sendJson(res, 200, db.reservations);
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        if (data.action === 'update_status') {
          db.reservations = db.reservations.map((r) =>
            r.id === data.resId ? { ...r, status: data.status, tableNumber: data.tableNumber ?? r.tableNumber } : r
          );
          persistDB();
          broadcast('RESERVATION_UPDATED', { resId: data.resId, status: data.status });
          return sendJson(res, 200, { success: true });
        }
        if (data.action === 'edit_reservation') {
          db.reservations = db.reservations.map((r) => (r.id === data.reservation.id ? data.reservation : r));
          persistDB();
          broadcast('RESERVATION_EDITED', data.reservation);
          return sendJson(res, 200, { success: true });
        }
        if (data.action === 'delete_reservation') {
          db.reservations = db.reservations.filter((r) => r.id !== data.resId);
          persistDB();
          broadcast('RESERVATION_DELETED', { resId: data.resId });
          return sendJson(res, 200, { success: true });
        }
        db.reservations = [data, ...db.reservations.filter((r) => r.id !== data.id)];
        persistDB();
        broadcast('NEW_RESERVATION', data);
        return sendJson(res, 201, { success: true, reservation: data });
      });
    }
  }

  // Inventory & 86'd Dishes Endpoints
  if (url.pathname === '/api/inventory') {
    if (req.method === 'GET') {
      return sendJson(res, 200, db.inventory);
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        db.inventory = { ...db.inventory, ...data };
        persistDB();
        broadcast('INVENTORY_UPDATED', data);
        return sendJson(res, 200, { success: true, inventory: db.inventory });
      });
    }
  }

  // Tables Catalog & State Endpoints
  if (url.pathname === '/api/tables') {
    if (req.method === 'GET') {
      return sendJson(res, 200, { catalog: db.tablesCatalog, state: db.tablesState });
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        if (data.catalog) db.tablesCatalog = data.catalog;
        if (data.state) db.tablesState = data.state;
        persistDB();
        broadcast('TABLES_UPDATED', { catalog: db.tablesCatalog, state: db.tablesState });
        return sendJson(res, 200, { success: true });
      });
    }
  }

  // Website CMS Endpoints
  if (url.pathname === '/api/cms') {
    if (req.method === 'GET') {
      return sendJson(res, 200, db.websiteCMS);
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        db.websiteCMS = data;
        persistDB();
        broadcast('CMS_UPDATED', db.websiteCMS);
        return sendJson(res, 200, { success: true, cms: db.websiteCMS });
      });
    }
  }

  // Role Permissions Endpoints
  if (url.pathname === '/api/permissions') {
    if (req.method === 'GET') {
      return sendJson(res, 200, db.rolePermissions);
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        db.rolePermissions = { ...db.rolePermissions, ...data };
        persistDB();
        broadcast('PERMISSIONS_UPDATED', db.rolePermissions);
        return sendJson(res, 200, { success: true, permissions: db.rolePermissions });
      });
    }
  }

  // Lightweight Live Rider Location Ping (Zero Map Server Load)
  if (url.pathname === '/api/rider-location' && req.method === 'POST') {
    return readBody((data) => {
      const { orderId, riderLocation } = data;
      if (!orderId || !riderLocation) {
        return sendJson(res, 400, { error: 'Missing orderId or riderLocation' });
      }
      db.orders = db.orders.map((o) =>
        o.id === orderId ? { ...o, riderLocation } : o
      );
      persistDB();
      broadcast('RIDER_LOCATION_UPDATED', { orderId, riderLocation });
      return sendJson(res, 200, { success: true });
    });
  }

  // Staff Directory Sync Endpoints
  if (url.pathname === '/api/staff') {
    if (req.method === 'GET') {
      return sendJson(res, 200, db.staffDirectory || []);
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        if (Array.isArray(data)) {
          db.staffDirectory = data;
          persistDB();
          broadcast('STAFF_DIRECTORY_UPDATED', data);
        }
        return sendJson(res, 200, { success: true });
      });
    }
  }

  // Owner Settings Sync Endpoints (Tax, Delivery, Service Toggles, Security Locks)
  if (url.pathname === '/api/owner-settings') {
    if (req.method === 'GET') {
      return sendJson(res, 200, db.ownerSettings || {});
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        db.ownerSettings = data && typeof data === 'object' ? data : {};
        persistDB();
        broadcast('OWNER_SETTINGS_UPDATED', db.ownerSettings);
        return sendJson(res, 200, { success: true, settings: db.ownerSettings });
      });
    }
  }

  // Owner Audit Trail Endpoints
  if (url.pathname === '/api/audit-logs') {
    if (req.method === 'GET') {
      return sendJson(res, 200, Array.isArray(db.auditLogs) ? db.auditLogs : []);
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        if (Array.isArray(data)) {
          db.auditLogs = data.slice(0, 250);
          persistDB();
          broadcast('AUDIT_LOG_UPDATED', db.auditLogs);
        }
        return sendJson(res, 200, { success: true });
      });
    }
  }

  // Rider Customer Reviews Sync Endpoints
  if (url.pathname === '/api/rider-reviews') {
    if (req.method === 'GET') {
      return sendJson(res, 200, Array.isArray(db.riderReviews) ? db.riderReviews : []);
    }
    if (req.method === 'POST') {
      return readBody((data) => {
        if (Array.isArray(data)) {
          db.riderReviews = data;
          persistDB();
          broadcast('RIDER_REVIEWS_UPDATED', db.riderReviews);
        } else if (data && data.id) {
          const list = Array.isArray(db.riderReviews) ? db.riderReviews : [];
          db.riderReviews = [data, ...list.filter((r) => r.id !== data.id && r.orderId !== data.orderId)];
          persistDB();
          broadcast('RIDER_REVIEWS_UPDATED', db.riderReviews);
        }
        return sendJson(res, 200, { success: true, reviews: db.riderReviews });
      });
    }
  }

  // Generic Event Broadcast
  if (url.pathname === '/api/broadcast' && req.method === 'POST') {
    return readBody((data) => {
      broadcast(data.event, data.payload);
      return sendJson(res, 200, { broadcasted: true });
    });
  }

  sendJson(res, 404, { error: 'Not Found' });
});

server.listen(PORT, () => {
  console.log(`⚡ Flavoro Cross-URL Real-Time Sync & Media Hub listening on http://localhost:${PORT}`);
});
