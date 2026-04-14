// Cleanup carts created recently (admin) or delete specified cart IDs
// Usage:
//   node server/cleanup-carts.js           # deletes carts created in the last 120 minutes
//   node server/cleanup-carts.js 8 9 10   # deletes carts with IDs 8,9,10

const BASE = 'http://localhost:4000';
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

async function main() {
  console.log('[cleanup-carts] waiting for server /healthz...');
  let ready = false;
  for (let i = 0; i < 20; i++) {
    try {
      const r = await fetchJson('/healthz');
      if (r.ok) { ready = true; break; }
    } catch (e) {}
    await wait(300);
  }
  if (!ready) {
    console.error('[cleanup-carts] server did not respond on /healthz');
    process.exit(1);
  }

  console.log('[cleanup-carts] logging in as admin');
  let r = await fetchJson('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alexander@bcdsiomai.com', password: 'admin123' })
  });
  if (!r.ok) { console.error('[cleanup-carts] admin login failed', r); process.exit(1); }
  const adminToken = r.body.token;

  // If cart IDs specified on command line, delete those
  const args = process.argv.slice(2).map(a => Number(a)).filter(Number.isFinite);
  if (args.length > 0) {
    for (const id of args) {
      console.log('[cleanup-carts] deleting cart id', id);
      const del = await fetchJson(`/api/cart-units/${id}`, { method: 'DELETE', headers: authHeaders(adminToken) });
      console.log('[cleanup-carts] result:', del.ok ? 'deleted' : del);
    }
    process.exit(0);
  }

  // Otherwise, find carts created in the last N minutes
  const lookbackMinutes = 120;
  r = await fetchJson('/api/cart-units', { headers: authHeaders(adminToken) });
  if (!r.ok) { console.error('[cleanup-carts] failed to list carts', r); process.exit(1); }
  const carts = Array.isArray(r.body) ? r.body : [];
  const cutoff = Date.now() - lookbackMinutes * 60 * 1000;
  const candidates = carts.filter(c => {
    const created = c.created_at ? Date.parse(c.created_at) : 0;
    return created >= cutoff;
  });

  if (candidates.length === 0) { console.log('[cleanup-carts] no recent carts to delete'); process.exit(0); }
  console.log('[cleanup-carts] deleting carts:', candidates.map(c => ({ id: c.id, name: c.name })));

  for (const c of candidates) {
    const del = await fetchJson(`/api/cart-units/${c.id}`, { method: 'DELETE', headers: authHeaders(adminToken) });
    console.log('[cleanup-carts] cart', c.id, 'delete result:', del.ok ? 'deleted' : del);
  }

  console.log('[cleanup-carts] done');
  process.exit(0);
}

main().catch(err => { console.error('[cleanup-carts] unexpected error', err); process.exit(1); });
