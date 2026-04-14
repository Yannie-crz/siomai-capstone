// Archive active dispatch for a cart (if any) and delete the cart unit (admin)
// Usage: node server/archive-and-delete-cart.js [cartId]

const BASE = 'http://localhost:4000';
const cartId = Number(process.argv[2] || 8);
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
  console.log(`[archdel] cartId=${cartId}`);
  // wait for server
  let ready = false;
  for (let i = 0; i < 20; i++) {
    try { const h = await fetchJson('/healthz'); if (h.ok) { ready = true; break; } } catch (e) {}
    await wait(300);
  }
  if (!ready) { console.error('[archdel] server not ready'); process.exit(1); }

  // admin login
  console.log('[archdel] admin login');
  let r = await fetchJson('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alexander@bcdsiomai.com', password: 'admin123' })
  });
  if (!r.ok) { console.error('[archdel] admin login failed', r); process.exit(1); }
  const adminToken = r.body.token;
  const headers = authHeaders(adminToken);

  // fetch active dispatched items for cart
  console.log('[archdel] fetching active dispatches for cart');
  r = await fetchJson('/api/dispatches?status=dispatched', { headers });
  if (!r.ok) { console.error('[archdel] failed to fetch dispatches', r); process.exit(1); }
  const list = Array.isArray(r.body) ? r.body : [];
  const active = list.find(d => Number(d.cartId) === Number(cartId));

  if (active) {
    console.log(`[archdel] found active dispatch id=${active.id}, archiving...`);
    const archive = await fetchJson(`/api/dispatches/${active.id}/archive`, { method: 'PUT', headers });
    if (!archive.ok) { console.error('[archdel] archive failed', archive); process.exit(1); }
    console.log('[archdel] archive result', archive.body);
    await wait(500);
  } else {
    console.log('[archdel] no active dispatch found for cart');
  }

  console.log('[archdel] deleting cart', cartId);
  const del = await fetchJson(`/api/cart-units/${cartId}`, { method: 'DELETE', headers });
  if (!del.ok) { console.error('[archdel] delete failed', del); process.exit(1); }
  console.log('[archdel] cart deleted', del.body);
  process.exit(0);
}

main().catch(err => { console.error('[archdel] unexpected error', err); process.exit(1); });
