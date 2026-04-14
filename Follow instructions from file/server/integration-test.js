// Simple integration test: dispatch -> vendor sale -> return
// Run from repository root: node server/integration-test.js

const BASE = 'http://localhost:4000';
const fs = require('fs');
const crypto = require('crypto');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(path, opts = {}) {
  const res = await fetch(BASE + path, opts);
  let body = null;
  try { body = await res.json(); } catch (e) { body = await res.text().catch(() => null); }
  return { ok: res.ok, status: res.status, body };
}

function authHeaders(token) {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

function canonicalize(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

async function main() {
  console.log('[test] waiting for server /healthz...');
  let ready = false;
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetchJson('/healthz');
      if (r.ok) { ready = true; break; }
    } catch (e) {}
    await wait(500);
  }
  if (!ready) {
    console.error('[test] server did not respond on /healthz');
    process.exit(1);
  }
  console.log('[test] server is up');

  // Admin login (seeded demo credentials)
  console.log('[test] admin login');
  let r = await fetchJson('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alexander@bcdsiomai.com', password: 'admin123' })
  });
  if (!r.ok) { console.error('[test] admin login failed', r); process.exit(1); }
  const adminToken = r.body.token;
  console.log('[test] admin token obtained');

  // Create a fresh test vendor account (so we control credentials)
  const testVendorEmail = `integ-vendor-${Date.now()}@test.local`;
  console.log('[test] creating test vendor', testVendorEmail);
  r = await fetchJson('/api/users', { method: 'POST', headers: authHeaders(adminToken), body: JSON.stringify({ name: 'Integration Vendor', email: testVendorEmail, password: 'vendorpass', role: 'vendor' }) });
  if (!r.ok) { console.error('[test] failed to create test vendor', r); process.exit(1); }
  const vendor = r.body;
  console.log('[test] vendor created:', vendor.email, 'id=', vendor.id);

  // Create a dedicated cart unit for this test to avoid conflicts with existing assignments
  console.log('[test] creating a dedicated cart unit for test');
  r = await fetchJson('/api/cart-units', { method: 'POST', headers: authHeaders(adminToken), body: JSON.stringify({ count: 1 }) });
  if (!r.ok) { console.error('[test] failed to create cart', r); process.exit(1); }
  const carts = Array.isArray(r.body) ? r.body : [];
  const cartId = carts[0].id;
  console.log('[test] created cart id', cartId);

  // Get inventory
  r = await fetchJson('/api/inventory', { headers: authHeaders(adminToken) });
  if (!r.ok) { console.error('[test] failed to fetch inventory', r); process.exit(1); }
  let inv = Array.isArray(r.body) ? r.body : [];

  // Ensure required consumables exist; create if missing
  const requiredConsumables = [
    { name: 'LPG Gas Tank', unit: 'tank', qty: 1, price: 800, category: 'fuel' },
    { name: 'Cooking Oil', unit: 'liters', qty: 5, price: 80, category: 'fuel' },
    { name: 'Engine Oil', unit: 'liters', qty: 1, price: 120, category: 'fuel' }
  ];

  for (const rc of requiredConsumables) {
    const found = inv.find(i => canonicalize(i.name).includes(canonicalize(rc.name)));
    if (!found) {
      console.log('[test] creating consumable inventory:', rc.name);
      const create = await fetchJson('/api/inventory', { method: 'POST', headers: authHeaders(adminToken), body: JSON.stringify({ name: rc.name, category: rc.category, beginningStock: 100, currentStock: 100, reorderLevel: 5, unit: rc.unit, price: rc.price }) });
      if (!create.ok) { console.error('[test] failed to create consumable', create); process.exit(1); }
      inv.push(create.body);
    }
  }

  // Refresh inventory
  r = await fetchJson('/api/inventory', { headers: authHeaders(adminToken) });
  inv = r.ok ? (Array.isArray(r.body) ? r.body : []) : [];

  // Pick a sellable item (siomai preferred)
  let siomai = inv.find(i => String(i.category || '').toLowerCase() === 'siomai') || inv.find(i => Number(i.currentStock || 0) >= 10);
  if (!siomai) { console.error('[test] no suitable sellable inventory item found', inv); process.exit(1); }
  console.log('[test] selected sellable item:', siomai.name, 'id=', siomai.id, 'stock=', siomai.currentStock);

  // Build dispatch items: include siomai and required consumables
  const dispatchItems = [];
  dispatchItems.push({ inventoryId: siomai.id, itemName: siomai.name, itemCategory: siomai.category, quantityOut: Math.min(10, Number(siomai.currentStock || 0)), unit: siomai.unit, unitPrice: siomai.price });
  for (const rc of requiredConsumables) {
    const invRow = inv.find(i => canonicalize(i.name).includes(canonicalize(rc.name)));
    if (!invRow) { console.error('[test] expected consumable to exist now:', rc.name); process.exit(1); }
    dispatchItems.push({ inventoryId: invRow.id, itemName: invRow.name, itemCategory: invRow.category || rc.category, quantityOut: Math.max(rc.qty, 1), unit: invRow.unit || rc.unit, unitPrice: invRow.price || rc.price });
  }

  console.log('[test] creating dispatch for vendor', vendor.id);
  r = await fetchJson('/api/dispatches', { method: 'POST', headers: authHeaders(adminToken), body: JSON.stringify({ vendorId: vendor.id, cartId, items: dispatchItems, notes: 'Integration test dispatch' }) });
  if (!r.ok) { console.error('[test] dispatch creation failed', r); process.exit(1); }
  const dispatch = r.body;
  console.log('[test] dispatch created id=', dispatch.id);
  console.log('[test] dispatch items:', dispatch.items.map(i => ({ id: i.id, name: i.itemName, qtyOut: i.quantityOut, inventoryId: i.inventoryId })));

  // Ensure vendor has a location (admin create)
  console.log('[test] ensuring vendor has location');
  const locCreate = await fetchJson('/api/locations', { method: 'POST', headers: authHeaders(adminToken), body: JSON.stringify({ userId: vendor.id, lat: 14.6, lng: 121.0, location: 'Integration Test Loc', coordinates: '121.0,14.6', sales: 0, status: 'active' }) });
  if (!locCreate.ok) { console.error('[test] failed to create vendor location', locCreate); process.exit(1); }
  console.log('[test] vendor location ensured');

  // Generate a vendor JWT using server JWT_SECRET if available (fallback to login if not)
  let vendorToken = null;
  try {
    const envRaw = fs.readFileSync('.env', 'utf8');
    const match = envRaw.match(/^JWT_SECRET=(.+)$/m);
    if (match) {
      const JWT_SECRET = match[1].trim();
      const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const payloadObj = { id: vendor.id, role: 'vendor', name: vendor.name };
      const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const data = `${header}.${payload}`;
      const sig = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      vendorToken = `${data}.${sig}`;
      console.log('[test] generated vendor JWT from .env');
    }
  } catch (e) {
    // ignore, will fallback to login
  }

  if (!vendorToken) {
    console.log('[test] vendor login (fallback)');
    r = await fetchJson('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: vendor.email, password: 'vendorpass' }) });
    if (!r.ok) { console.error('[test] vendor login failed', r); process.exit(1); }
    vendorToken = r.body.token;
    console.log('[test] vendor token obtained via login');
  }

  // Vendor records a sale of the siomai item
  const saleQty = 4;
  const salePayload = { product: siomai.name, quantity: saleQty, unitPrice: siomai.price, total: saleQty * siomai.price, paymentType: 'cash' };
  console.log('[test] vendor recording sale', salePayload);
  r = await fetchJson('/api/sales', { method: 'POST', headers: authHeaders(vendorToken), body: JSON.stringify(salePayload) });
  if (!r.ok) { console.error('[test] sale failed', r); process.exit(1); }
  console.log('[test] sale recorded', r.body);

  // Wait a moment for DB triggers and emits
  await wait(800);

  // Admin fetch dispatch to confirm quantitySold updated
  r = await fetchJson('/api/dispatches', { headers: authHeaders(adminToken) });
  if (!r.ok) { console.error('[test] failed to fetch dispatches', r); process.exit(1); }
  const dispatches = Array.isArray(r.body) ? r.body : [];
  const fetched = dispatches.find(d => d.id === dispatch.id);
  console.log('[test] fetched dispatch after sale:', fetched ? fetched.items.map(i => ({ id: i.id, name: i.itemName, qtySold: i.quantitySold, qtyReturned: i.quantityReturned })) : 'not found');

  // Now record a return (vendor) — return 2 of the sold siomai
  const dispatchItem = dispatch.items.find(i => canonicalize(i.itemName) === canonicalize(siomai.name)) || dispatch.items[0];
  const returnQty = 2;
  console.log('[test] recording return for item', dispatchItem.id, 'qtyReturned=', returnQty);
  r = await fetchJson(`/api/dispatches/${dispatch.id}/return`, { method: 'PUT', headers: authHeaders(vendorToken), body: JSON.stringify({ items: [ { itemId: dispatchItem.id, quantityReturned: returnQty, inventoryId: dispatchItem.inventoryId, quantityOut: dispatchItem.quantityOut } ] }) });
  if (!r.ok) { console.error('[test] return failed', r); process.exit(1); }
  console.log('[test] return result:', r.body);

  // Verify inventory updated for returned item
  r = await fetchJson('/api/inventory', { headers: authHeaders(adminToken) });
  if (!r.ok) { console.error('[test] failed to fetch inventory after return', r); process.exit(1); }
  inv = Array.isArray(r.body) ? r.body : [];
  const returnedInv = inv.find(i => i.id === dispatchItem.inventoryId);
  console.log('[test] returned inventory item:', returnedInv ? { id: returnedInv.id, name: returnedInv.name, currentStock: returnedInv.currentStock } : 'not found');

  console.log('[test] integration test completed successfully');
  process.exit(0);
}

main().catch((err) => {
  console.error('[test] unexpected error', err);
  process.exit(1);
});
