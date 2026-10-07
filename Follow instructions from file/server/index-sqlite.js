const express = require("express");
const http = require("http");
const cors = require("cors");
const cookieParser = require('cookie-parser');
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { db, init } = require("./db");

init();

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

const app = express();
// Allow cookies from frontend and JSON bodies
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(cookieParser());
app.use(express.json());

app.get('/healthz', (req, res) => {
  res.status(200).json({ status: 'ok', time: new Date().toISOString() });
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Socket auth: allow anonymous connections but attach user if token provided
io.use((socket, next) => {
  // Support token via handshake.auth.token or cookies
  let token = socket.handshake.auth && socket.handshake.auth.token;
  if (!token && socket.handshake.headers && socket.handshake.headers.cookie) {
    const raw = socket.handshake.headers.cookie.split(';').map(s => s.trim());
    const match = raw.find(s => s.startsWith('sc_token='));
    if (match) token = match.split('=')[1];
  }
  if (!token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    socket.user = payload;
  } catch (e) {
    // ignore invalid token — proceed as anonymous
  }
  next();
});
  const DEMO_USERS = [
    { id: 1, name: 'Alexander De Asis', email: 'alexander@bcdsiomai.com', password: 'admin123', role: 'admin', initials: 'AD', title: 'Owner / Admin' },
    { id: 2, name: 'Edrei Josh Cruz', email: 'edrei@bcdsiomai.com', password: 'vendor123', role: 'vendor', initials: 'EJ', title: 'Cart Vendor' },
  ];

io.on("connection", (socket) => {
  console.log("socket connected", socket.id, socket.user ? `user:${socket.user.id}` : "anonymous");
  socket.on("disconnect", () => console.log("socket disconnected", socket.id));
});

// Login endpoint (simple email/password) with demo-user fallback
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Missing credentials" });
  db.get(`SELECT id,name,email,role,initials,title,password FROM users WHERE LOWER(email)=LOWER(?)`, [email], (err, row) => {
    if (err) console.warn('[login] DB lookup error, falling back to demo users', err && err.message);
    let found = null;
    if (!err && row) {
      const stored = row.password || "";
      const ok = stored === password || require('bcryptjs').compareSync(password, stored);
      if (ok) {
        const { password: _pw, ...user } = row;
        found = user;
      }
    }
    if (!found) {
      const demo = DEMO_USERS.find((d) => d.email.toLowerCase() === (email || '').toLowerCase());
      if (demo && demo.password === password) {
        const { password: _pw, ...user } = demo;
        found = user;
      }
    }
    if (!found) return res.status(401).json({ error: "Invalid credentials" });
    const token = jwt.sign({ id: found.id, role: found.role, name: found.name }, JWT_SECRET, { expiresIn: '8h' });
    res.cookie('sc_token', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 3600 * 1000 });
    try { console.log(`[login] user=${email} id=${found.id} role=${found.role}`); } catch (e) {}
    res.json({ user: found, token });
  });
});

// Demo credentials (dev only) - returns password so frontend can populate demo buttons
app.get("/api/demo-credentials", (req, res) => {
  db.all(`SELECT id,name,email,password,role,initials,title FROM users`, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Logout — clear HttpOnly cookie
app.post('/api/logout', (req, res) => {
  res.clearCookie('sc_token', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' });
  res.clearCookie('sc_token', { path: '/' });
  res.json({ success: true });
});

// Update user profile (name, email)
app.put('/api/users/:id/profile', requireAuth, (req, res) => {
  const id = req.params.id;
  // Users can only update their own profile (unless admin)
  if (req.user.id !== Number(id) && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' });
  }
  const { name, email, phone } = req.body;

  db.get(`SELECT id, name, email, role FROM users WHERE id=?`, [id], (err, userRow) => {
    if (err || !userRow) return res.status(404).json({ error: 'User not found' });

    // RBAC: Vendor accounts cannot change their login email
    if (req.user.role === 'vendor' && req.user.id === Number(id)) {
      if (email !== undefined && String(email).trim().toLowerCase() !== String(userRow.email).trim().toLowerCase()) {
        return res.status(403).json({ error: 'Vendors are not permitted to change their email address. Vendor login emails are fixed by the administrator.' });
      }
      if (name !== undefined && String(name).trim() !== String(userRow.name).trim()) {
        return res.status(403).json({ error: 'Vendors are not permitted to change their account name. Please contact an administrator.' });
      }
    }

    const updatedName = req.user.role === 'vendor' ? userRow.name : (name || userRow.name);
    const updatedEmail = req.user.role === 'vendor' ? userRow.email : (email ? String(email).trim().toLowerCase() : userRow.email);

    db.run(`UPDATE users SET name=?, email=?, phone=? WHERE id=?`, [updatedName, updatedEmail, phone || null, id], function (err2) {
      if (err2) return res.status(500).json({ error: err2.message });
      db.get(`SELECT id,name,email,role,initials,title,phone FROM users WHERE id=?`, [id], (e, row) => {
        if (e || !row) return res.status(404).json({ error: 'User not found' });
        res.json(row);
      });
    });
  });
});

// Update user password
app.put('/api/users/:id/password', requireAuth, (req, res) => {
  const id = req.params.id;
  // Users can only update their own password
  if (req.user.id !== Number(id)) {
    return res.status(403).json({ error: 'Not authorized' });
  }
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new password required' });
  }
  db.get(`SELECT password FROM users WHERE id=?`, [id], (err, row) => {
    if (err || !row) return res.status(404).json({ error: 'User not found' });
    // Check current password
    const stored = row.password || "";
    const ok = stored === currentPassword || require('bcryptjs').compareSync(currentPassword, stored);
    if (!ok) return res.status(401).json({ error: 'Current password is incorrect' });
    // Update to new password (store plaintext for demo; in production, hash it)
    db.run(`UPDATE users SET password=? WHERE id=?`, [newPassword, id], function (uerr) {
      if (uerr) return res.status(500).json({ error: uerr.message });
      res.json({ success: true });
    });
  });
});

// Auth helper for REST endpoints
function requireAuth(req, res, next) {
  // Accept token in Authorization header or HttpOnly cookie `sc_token`
  let token = null;
  const auth = req.headers.authorization;
  if (auth && auth.split(' ')[0] === 'Bearer') token = auth.split(' ')[1];
  if (!token && req.cookies && req.cookies.sc_token) token = req.cookies.sc_token;
  if (!token) return res.status(401).json({ error: 'Missing Authorization' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Notification preferences
app.get('/api/notification-preferences', requireAuth, (req, res) => {
  db.get(`SELECT notification_prefs FROM user_preferences WHERE userId=?`, [req.user.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row || !row.notification_prefs) return res.json({});
    try {
      res.json(JSON.parse(row.notification_prefs));
    } catch (_) {
      res.json({});
    }
  });
});

app.put('/api/notification-preferences', requireAuth, (req, res) => {
  const allowedKeys = ['lowStock', 'dailySummary', 'salesTarget', 'expenseReminder', 'weeklyReport', 'soundEnabled'];
  const prefs = req.body || {};
  const filtered = allowedKeys.reduce((acc, key) => {
    if (typeof prefs[key] === 'boolean') acc[key] = prefs[key];
    return acc;
  }, {});

  const jsonStr = JSON.stringify(filtered);
  const now = new Date().toISOString();
  db.run(`
    INSERT INTO user_preferences (userId, notification_prefs, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(userId) DO UPDATE SET notification_prefs=excluded.notification_prefs, updated_at=excluded.updated_at
  `, [req.user.id, jsonStr, now], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json(filtered);
  });
});

const DEFAULT_EXPENSE_CATEGORIES = [
  "Ingredients",
  "LPG & Fuel",
  "Transportation",
  "Ice & Utilities",
  "Packaging",
  "Space / Rent",
  "Salaries",
  "Damaged / Dropped Goods",
  "Other",
];

// Global Shared Expense Categories (Synced across Admin & Cart Vendors)
app.get('/api/expense-categories', requireAuth, (req, res) => {
  db.get(`SELECT notification_prefs FROM user_preferences WHERE userId=1`, (err, row) => {
    if (err || !row || !row.notification_prefs) {
      return res.json(DEFAULT_EXPENSE_CATEGORIES);
    }
    try {
      const parsed = JSON.parse(row.notification_prefs);
      if (Array.isArray(parsed?.expense_categories) && parsed.expense_categories.length > 0) {
        return res.json(parsed.expense_categories);
      }
    } catch (_) {}
    return res.json(DEFAULT_EXPENSE_CATEGORIES);
  });
});

app.put('/api/expense-categories', requireAuth, (req, res) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Only administrators can update shared expense categories' });
  }

  const { categories } = req.body;
  if (!Array.isArray(categories) || categories.length === 0) {
    return res.status(400).json({ error: 'Categories must be a non-empty array of strings' });
  }

  const cleaned = Array.from(
    new Set(
      categories
        .filter((c) => typeof c === 'string' && c.trim().length > 0)
        .map((c) => c.trim())
    )
  );

  db.get(`SELECT notification_prefs FROM user_preferences WHERE userId=1`, (err, row) => {
    let existingPrefs = {};
    if (!err && row?.notification_prefs) {
      try { existingPrefs = JSON.parse(row.notification_prefs); } catch (_) {}
    }

    const mergedPrefs = {
      ...existingPrefs,
      expense_categories: cleaned,
    };

    const jsonStr = JSON.stringify(mergedPrefs);
    const now = new Date().toISOString();

    db.run(`
      INSERT INTO user_preferences (userId, notification_prefs, updated_at)
      VALUES (1, ?, ?)
      ON CONFLICT(userId) DO UPDATE SET notification_prefs=excluded.notification_prefs, updated_at=excluded.updated_at
    `, [jsonStr, now], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      if (typeof io !== 'undefined' && io?.emit) {
        io.emit('expense-categories:updated', cleaned);
      }
      res.json({ success: true, categories: cleaned });
    });
  });
});

// Users list
app.get("/api/users", (req, res) => {
  db.all(`SELECT id,name,email,role,initials,title FROM users`, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Locations
app.get("/api/locations", requireAuth, (req, res) => {
  // Admins can see all locations; vendors see only their own
  if (req.user?.role === 'admin') {
    db.all(`SELECT * FROM locations`, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  } else {
    db.all(`SELECT * FROM locations WHERE userId=?`, [req.user.id], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  }
});

// Create or update location (by userId)
app.post("/api/locations", requireAuth, (req, res) => {
  const { userId: bodyUserId, lat, lng, location, coordinates, sales, status } = req.body;
  // For security: vendors may only post their own location; admins may post for any user
  const userId = req.user.role === 'admin' ? bodyUserId || req.user.id : req.user.id;
  if (!userId) return res.status(400).json({ error: "Missing userId" });
  const now = new Date().toISOString();
      db.get(`SELECT * FROM locations WHERE userId=?`, [userId], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row) {
      db.run(
        `UPDATE locations SET lat=?,lng=?,location=?,coordinates=?,sales=?,status=?,updatedAt=? WHERE userId=?`,
        [lat, lng, location, coordinates, sales || 0, status || 'active', now, userId],
        function (uerr) {
          if (uerr) return res.status(500).json({ error: uerr.message });
          db.get(`SELECT * FROM locations WHERE userId=?`, [userId], (e, updated) => {
            // also record to history
                  db.run(`INSERT INTO location_history (userId,lat,lng,location,coordinates,sales,status,createdAt) VALUES (?,?,?,?,?,?,?,?)`,
                    [userId, lat, lng, location, coordinates, sales || 0, status || 'active', now]);
                  // emit update (payload is sanitized row)
                  io.emit("location:update", updated);
                  res.json(updated);
          });
        }
      );
    } else {
      db.run(
        `INSERT INTO locations (userId,lat,lng,location,coordinates,sales,status,updatedAt) VALUES (?,?,?,?,?,?,?,?)`,
        [userId, lat, lng, location, coordinates, sales || 0, status || 'active', now],
        function (ierr) {
          if (ierr) return res.status(500).json({ error: ierr.message });
          db.get(`SELECT * FROM locations WHERE id=?`, [this.lastID], (e, inserted) => {
            // also record to history
                  db.run(`INSERT INTO location_history (userId,lat,lng,location,coordinates,sales,status,createdAt) VALUES (?,?,?,?,?,?,?,?)`,
                    [userId, lat, lng, location, coordinates, sales || 0, status || 'active', now]);
                  io.emit("location:update", inserted);
                  res.json(inserted);
          });
        }
      );
    }
  });
});

// Return carts (vendors) with last-known location and simple path history
app.get('/api/carts', (req, res) => {
  // join users (vendor) with locations, and include recent path from location_history
  db.all(`SELECT u.id as userId, u.name as vendorName, u.email, l.id as locId, l.lat, l.lng, l.location, l.coordinates, l.sales, l.status, l.updatedAt
          FROM users u LEFT JOIN locations l ON u.id = l.userId WHERE u.role='vendor'`, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const results = [];
    let pending = rows.length;
    if (pending === 0) return res.json([]);
    rows.forEach((r) => {
      db.all(`SELECT lat,lng,location,coordinates,createdAt FROM location_history WHERE userId=? ORDER BY createdAt ASC LIMIT 200`, [r.userId], (herr, history) => {
        results.push({ vendorId: r.userId, vendorName: r.vendorName, email: r.email, lastLocation: r.location ? { lat: r.lat, lng: r.lng, location: r.location, coordinates: r.coordinates, sales: r.sales, status: r.status, updatedAt: r.updatedAt } : null, path: history || [] });
        pending -= 1;
        if (pending === 0) res.json(results);
      });
    });
  });
});

// Cart Maintenance Tracker
const sqliteMaintenanceSet = new Set();
app.get('/api/cart-maintenance', (req, res) => {
  res.json({ maintenanceCartIds: Array.from(sqliteMaintenanceSet) });
});

app.post('/api/cart-maintenance/toggle', requireAuth, (req, res) => {
  const cartId = Number(req.body?.cartId);
  const cartName = req.body?.cartName || `Cart ${cartId}`;
  if (!Number.isFinite(cartId)) return res.status(400).json({ error: 'Valid cartId is required' });

  let inMaintenance = false;
  if (sqliteMaintenanceSet.has(cartId)) {
    sqliteMaintenanceSet.delete(cartId);
    inMaintenance = false;
  } else {
    sqliteMaintenanceSet.add(cartId);
    inMaintenance = true;
  }

  const payload = {
    maintenanceCartIds: Array.from(sqliteMaintenanceSet),
    cartId,
    cartName,
    inMaintenance,
    updatedAt: new Date().toISOString(),
    updatedBy: req.user?.name || 'Administrator',
  };

  io.emit('cart:maintenance_updated', payload);
  res.json(payload);
});

// Protect modifying endpoints with requireAuth
app.post('/api/inventory', requireAuth, (req, res) => {
  const { name, category, beginningStock, currentStock, reorderLevel, unit, price } = req.body;
  const stmt = `INSERT INTO inventory (name,category,beginningStock,currentStock,reorderLevel,unit,price) VALUES (?,?,?,?,?,?,?)`;
  db.run(stmt, [name, category, beginningStock || 0, currentStock || 0, reorderLevel || 0, unit || '', price || 0], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get(`SELECT * FROM inventory WHERE id=?`, [this.lastID], (e, row) => {
      io.emit('inventory:created', row);
      res.json(row);
    });
  });
});

app.put('/api/inventory/:id', requireAuth, (req, res) => {
  const id = req.params.id;
  const { name, category, beginningStock, currentStock, reorderLevel, unit, price } = req.body;
  db.run(
    `UPDATE inventory SET name=?,category=?,beginningStock=?,currentStock=?,reorderLevel=?,unit=?,price=? WHERE id=?`,
    [name, category, beginningStock, currentStock, reorderLevel, unit, price, id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get(`SELECT * FROM inventory WHERE id=?`, [id], (e, row) => {
        io.emit('inventory:updated', row);
        res.json(row);
      });
    }
  );
});

app.delete('/api/inventory/:id', requireAuth, (req, res) => {
  const id = req.params.id;
  db.run(`DELETE FROM inventory WHERE id=?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    io.emit('inventory:deleted', { id: Number(id) });
    res.json({ success: true });
  });
});

// Admin: change price for an inventory item
app.put('/api/inventory/:id/price', requireAuth, (req, res) => {
  const id = req.params.id;
  const { price } = req.body;
  if (typeof price !== 'number') return res.status(400).json({ error: 'Invalid price' });
  // require admin
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  db.run(`UPDATE inventory SET price=? WHERE id=?`, [price, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get(`SELECT * FROM inventory WHERE id=?`, [id], (e, row) => {
      io.emit('inventory:updated', row);
      res.json(row);
    });
  });
});

// Inventory read (public) - return all items
app.get('/api/inventory', (req, res) => {
  db.all(`SELECT * FROM inventory`, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/sales', requireAuth, (req, res) => {
  const { date, product, quantity, unitPrice, total, paymentType } = req.body;
  const stmt = `INSERT INTO sales (date,product,quantity,unitPrice,total,paymentType) VALUES (?,?,?,?,?,?)`;
  db.run(stmt, [date || new Date().toISOString(), product, quantity, unitPrice, total, paymentType], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.run(`UPDATE inventory SET currentStock = currentStock - ? WHERE name = ?`, [quantity, product], () => {
      db.get(`SELECT * FROM sales WHERE id=?`, [this.lastID], (e, row) => res.json(row));
    });
  });
});

app.delete('/api/sales/:id', requireAuth, (req, res) => {
  const id = req.params.id;
  db.run(`DELETE FROM sales WHERE id=?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.post('/api/expenses', requireAuth, (req, res) => {
  const { date, category, description, amount } = req.body;
  const stmt = `INSERT INTO expenses (date,category,description,amount) VALUES (?,?,?,?)`;
  db.run(stmt, [date || new Date().toISOString(), category, description, amount], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get(`SELECT * FROM expenses WHERE id=?`, [this.lastID], (e, row) => {
      io.emit('expenses:created', row);
      res.json(row);
    });
  });
});

app.delete('/api/expenses/:id', requireAuth, (req, res) => {
  const id = req.params.id;
  db.run(`DELETE FROM expenses WHERE id=?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.post('/api/suppliers', requireAuth, (req, res) => {
  const { date, product, quantity, unitPrice, total, paymentType, userId } = req.body;
  const stmt = `INSERT INTO sales (date,product,quantity,unitPrice,total,paymentType,userId) VALUES (?,?,?,?,?,?,?)`;
  db.run(stmt, [date || new Date().toISOString(), product, quantity, unitPrice, total, paymentType, userId || null], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.run(`UPDATE inventory SET currentStock = currentStock - ? WHERE name = ?`, [quantity, product], () => {
      db.get(`SELECT * FROM sales WHERE id=?`, [this.lastID], (e, row) => {
        io.emit('sales:created', row);
        // also emit inventory change for clients to refresh
        db.all(`SELECT * FROM inventory`, (ierr, rows) => io.emit('inventory:bulk', rows));
        res.json(row);
      });
    });
  });
  const id = req.params.id;
  const { name, contact, email, address, products, priceList, lastOrderDate, rating } = req.body;
  db.run(`UPDATE suppliers SET name=?,contact=?,email=?,address=?,products=?,priceList=?,lastOrderDate=?,rating=? WHERE id=?`, [name, contact, email, address, JSON.stringify(products||[]), JSON.stringify(priceList||{}), lastOrderDate, rating, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get(`SELECT * FROM suppliers WHERE id=?`, [id], (e, row) => res.json({ ...row, products: JSON.parse(row.products || '[]'), priceList: JSON.parse(row.priceList || '{}') }));
  });
});

app.delete('/api/suppliers/:id', requireAuth, (req, res) => {
  const id = req.params.id;
  db.run(`DELETE FROM suppliers WHERE id=?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    io.emit('suppliers:deleted', { id: Number(id) });
    res.json({ success: true });
  });
});

// inventory routes were consolidated earlier with auth and socket emits

// Sales CRUD
app.get('/api/sales', (req, res) => {
  db.all(`SELECT * FROM sales ORDER BY id DESC`, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/sales', (req, res) => {
  const { date, product, quantity, unitPrice, total, paymentType } = req.body;
  const stmt = `INSERT INTO sales (date,product,quantity,unitPrice,total,paymentType) VALUES (?,?,?,?,?,?)`;
  db.run(stmt, [date || new Date().toISOString(), product, quantity, unitPrice, total, paymentType], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    // decrement inventory if product matches
    db.run(`UPDATE inventory SET currentStock = currentStock - ? WHERE name = ?`, [quantity, product], () => {
      db.get(`SELECT * FROM sales WHERE id=?`, [this.lastID], (e, row) => {
        io.emit('sales:created', row);
        // also emit inventory change for clients to refresh
        db.all(`SELECT * FROM inventory`, (ierr, rows) => io.emit('inventory:bulk', rows));
        res.json(row);
      });
    });
  });
});

app.delete('/api/sales/:id', (req, res) => {
  const id = req.params.id;
  db.run(`DELETE FROM sales WHERE id=?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    io.emit('sales:deleted', { id: Number(id) });
    res.json({ success: true });
  });
});

// Expenses CRUD
app.get('/api/expenses', (req, res) => {
  db.all(`SELECT * FROM expenses ORDER BY id DESC`, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/expenses', (req, res) => {
  const { date, category, description, amount } = req.body;
  const stmt = `INSERT INTO expenses (date,category,description,amount) VALUES (?,?,?,?)`;
  db.run(stmt, [date || new Date().toISOString(), category, description, amount], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get(`SELECT * FROM expenses WHERE id=?`, [this.lastID], (e, row) => res.json(row));
  });
});

app.delete('/api/expenses/:id', (req, res) => {
  const id = req.params.id;
  db.run(`DELETE FROM expenses WHERE id=?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    io.emit('expenses:deleted', { id: Number(id) });
    res.json({ success: true });
  });
});

// Suppliers CRUD
app.get('/api/suppliers', (req, res) => {
  db.all(`SELECT * FROM suppliers`, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    // parse JSON fields
    const parsed = rows.map((r) => ({ ...r, products: JSON.parse(r.products || '[]'), priceList: JSON.parse(r.priceList || '{}') }));
    res.json(parsed);
  });
});

app.post('/api/suppliers', (req, res) => {
  const { name, contact, email, address, products, priceList, lastOrderDate, rating } = req.body;
  const stmt = `INSERT INTO suppliers (name,contact,email,address,products,priceList,lastOrderDate,rating) VALUES (?,?,?,?,?,?,?,?)`;
  db.run(stmt, [name, contact, email, address, JSON.stringify(products || []), JSON.stringify(priceList || {}), lastOrderDate || new Date().toISOString(), rating || 4.0], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get(`SELECT * FROM suppliers WHERE id=?`, [this.lastID], (e, row) => {
      const parsed = { ...row, products: JSON.parse(row.products || '[]'), priceList: JSON.parse(row.priceList || '{}') };
      res.json(parsed);
    });
  });
});

app.put('/api/suppliers/:id', (req, res) => {
  const id = req.params.id;
  const { name, contact, email, address, products, priceList, lastOrderDate, rating } = req.body;
  db.run(`UPDATE suppliers SET name=?,contact=?,email=?,address=?,products=?,priceList=?,lastOrderDate=?,rating=? WHERE id=?`, [name, contact, email, address, JSON.stringify(products||[]), JSON.stringify(priceList||{}), lastOrderDate, rating, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get(`SELECT * FROM suppliers WHERE id=?`, [id], (e, row) => res.json({ ...row, products: JSON.parse(row.products || '[]'), priceList: JSON.parse(row.priceList || '{}') }));
  });
});

app.delete('/api/suppliers/:id', (req, res) => {
  const id = req.params.id;
  db.run(`DELETE FROM suppliers WHERE id=?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server listening on ${PORT}`));
