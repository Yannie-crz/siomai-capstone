// Cleanup integration test data: delete test vendors created by integration-test.js
// Usage: node server/cleanup-test-data.js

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
  console.log('[cleanup] waiting for server /healthz...');
  let ready = false;
  for (let i = 0; i < 20; i++) {
    try {
      const r = await fetchJson('/healthz');
      if (r.ok) { ready = true; break; }
    } catch (e) {}
    await wait(300);
  }
  if (!ready) {
    console.error('[cleanup] server did not respond on /healthz');
    process.exit(1);
  }

  console.log('[cleanup] logging in as admin');
  let r = await fetchJson('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alexander@bcdsiomai.com', password: 'admin123' })
  });
  if (!r.ok) {
    console.error('[cleanup] admin login failed', r);
    process.exit(1);
  }
  const adminToken = r.body.token;

  console.log('[cleanup] fetching users');
  r = await fetchJson('/api/users', { headers: authHeaders(adminToken) });
  if (!r.ok) {
    console.error('[cleanup] failed to list users', r);
    process.exit(1);
  }
  const users = Array.isArray(r.body) ? r.body : [];

  const candidates = users.filter(u => {
    const email = String(u.email || '').toLowerCase();
    return email.startsWith('integ-vendor-') || email.includes('@test.local') || u.name === 'Integration Vendor';
  });

  if (candidates.length === 0) {
    console.log('[cleanup] no test users found');
    process.exit(0);
  }

  console.log(`[cleanup] found ${candidates.length} test user(s):`, candidates.map(u => ({ id: u.id, email: u.email })));

  for (const u of candidates) {
    console.log('[cleanup] deleting user', u.id, u.email);
    const del = await fetchJson(`/api/users/${u.id}`, { method: 'DELETE', headers: authHeaders(adminToken) });
    if (!del.ok) {
      console.error('[cleanup] failed to delete user', u.id, del);
    } else {
      console.log('[cleanup] deleted user', u.id);
    }
  }

  console.log('[cleanup] done');
  process.exit(0);
}

main().catch((err) => {
  console.error('[cleanup] unexpected error', err);
  process.exit(1);
});
