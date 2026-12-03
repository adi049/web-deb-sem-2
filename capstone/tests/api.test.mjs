// DJ SHAGGY — live API workflow tests.
// Run:  npm test            (targets the live preview by default)
//       TARGET_URL=https://<functions-host> ADMIN_EMAIL=… ADMIN_PASSWORD=… npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';

const TARGET = (process.env.TARGET_URL || 'https://z35vpn.vercel.app').replace(/\/$/, '');
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://klbxdddojgijmwtfgzfn.supabase.co';
const ANON = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_ZkrKWAD9IDRgQA1zyfzqtA_ejuABtAz';

const api = (path, opts = {}) =>
  fetch(`${TARGET}${path}`, {
    method: opts.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  }).then(async (r) => ({ status: r.status, data: await r.json().catch(() => null) }));

let createdOrderId = null;
let adminToken = null;

test('public catalogue returns published products with public fields only', async () => {
  const { status, data } = await api('/api/products?limit=2');
  assert.equal(status, 200);
  assert.ok(Array.isArray(data) && data.length > 0);
  assert.ok(!('delivery_link' in data[0]), 'delivery links must not leak publicly');
});

test('checkout: order created with server-side pricing', async () => {
  const { status, data } = await api('/api/orders', {
    method: 'POST',
    body: { customer_name: 'AutoTest', email: 'autotest@example.com', phone: '+919876543210', items: [{ type: 'product', id: 1 }] },
  });
  assert.equal(status, 201);
  assert.ok(data.id.startsWith('DJS-'));
  assert.equal(data.amount, 499, 'price must come from the database, not the client');
  createdOrderId = data.id;
});

test('checkout: duplicate order within 5 minutes is idempotent', async () => {
  assert.ok(createdOrderId);
  const { status, data } = await api('/api/orders', {
    method: 'POST',
    body: { customer_name: 'AutoTest', email: 'autotest@example.com', phone: '+919876543210', items: [{ type: 'product', id: 1 }] },
  });
  assert.equal(status, 200);
  assert.equal(data.id, createdOrderId);
  assert.equal(data.existing, true);
});

test('checkout: invalid email rejected', async () => {
  const { status } = await api('/api/orders', {
    method: 'POST',
    body: { customer_name: 'X', email: 'not-an-email', phone: '1234567890', items: [{ type: 'product', id: 1 }] },
  });
  assert.equal(status, 400);
});

test('checkout: coupon validates with cap math', async () => {
  const { data } = await api('/api/discounts?code=WEDDING15&amount=2000');
  assert.equal(data.valid, true);
  assert.ok(data.discount <= 500, 'max_discount cap must hold');
});

test('upload: payment screenshot is stored privately (path only, no public URL)', async () => {
  // 1x1 transparent PNG
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  const { status, data } = await api('/api/upload', {
    method: 'POST',
    body: { kind: 'payment', fileName: 't.png', fileBase64: png, contentType: 'image/png' },
  });
  assert.equal(status, 200);
  assert.ok(data.path && data.path.startsWith('shots/'));
  assert.ok(!data.url, 'private bucket must not return a public URL');
});

test('payment proof: screenshot-only accepted; re-submit allowed while pending; rejected after approval', async () => {
  assert.ok(createdOrderId);
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  const up = await api('/api/upload', { method: 'POST', body: { kind: 'payment', fileName: 't2.png', fileBase64: png, contentType: 'image/png' } });
  const first = await api('/api/orders', {
    method: 'PUT',
    body: { id: createdOrderId, email: 'autotest@example.com', action: 'submit_payment', screenshot_path: up.data.path },
  });
  assert.equal(first.status, 200);
  // While still pending verification, customers may correct/resubmit their proof.
  const second = await api('/api/orders', {
    method: 'PUT',
    body: { id: createdOrderId, email: 'autotest@example.com', action: 'submit_payment', utr: 'AGAIN99999' },
  });
  assert.equal(second.status, 200, 'pending orders must allow corrected proof');
});

test('security: admin list requires auth', async () => {
  const { status } = await api('/api/orders');
  assert.equal(status, 401);
});

test('security: cross-site write rejected', async () => {
  const res = await fetch(`${TARGET}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example.com', 'Sec-Fetch-Site': 'cross-site' },
    body: JSON.stringify({ customer_name: 'X', email: 'x@x.co', phone: '1234567890', items: [{ type: 'product', id: 1 }] }),
  });
  assert.equal(res.status, 403);
});

test('admin flow: login, approve, double-approve blocked (needs ADMIN_EMAIL/ADMIN_PASSWORD)', async (t) => {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    t.skip('admin credentials not provided');
    return;
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: ANON, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
  }).then((r) => r.json());
  adminToken = res.access_token;
  assert.ok(adminToken, 'admin login must return a session');
  assert.ok(createdOrderId, 'needs the order created above');
  const approve = await api('/api/orders', { method: 'PUT', token: adminToken, body: { id: createdOrderId, action: 'approve' } });
  assert.equal(approve.status, 200);
  assert.equal(approve.data.payment_status, 'verified');
  const again = await api('/api/orders', { method: 'PUT', token: adminToken, body: { id: createdOrderId, action: 'approve' } });
  assert.equal(again.status, 400, 'double approval must be blocked');
  // After approval, customer payment changes are locked.
  const late = await api('/api/orders', {
    method: 'PUT',
    body: { id: createdOrderId, email: 'autotest@example.com', action: 'submit_payment', utr: 'TOOLATE123' },
  });
  assert.equal(late.status, 400, 'approved orders must reject payment-detail changes');
});
