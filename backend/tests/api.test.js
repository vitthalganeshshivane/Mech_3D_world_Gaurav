const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.JWT_SECRET = 'test-jwt-secret-for-unit-tests-only';

const { createApp } = require('../app');
const { sanitizeObject } = require('../utils/sanitize');
const { generateReference, slugify } = require('../utils/referenceGenerator');

function startTestServer() {
  const app = createApp();
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

test('sanitizeObject strips $ operators and dot keys for NoSQL injection protection', () => {
  const dirty = {
    email: 'user@example.com',
    password: { $ne: '' },
    'nested.key': 'bad',
    ok: [{ $gt: 1, safe: 'yes' }],
  };
  const clean = sanitizeObject(dirty);
  assert.equal(clean.email, 'user@example.com');
  assert.deepEqual(clean.password, {});
  assert.equal(clean['nested.key'], undefined);
  assert.deepEqual(clean.ok, [{ safe: 'yes' }]);
});

test('generateReference and slugify produce expected formats', () => {
  const ref = generateReference('M3D-ENQ');
  assert.match(ref, /^M3D-ENQ-\d{8}-[A-F0-9]{6}$/);
  assert.equal(slugify('Custom 3D Bracket (v2)!'), 'custom-3d-bracket-v2');
});

test('API health, validation, and authorization guards behave securely', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    // 1. Health check reports 503 when MongoDB Atlas is not connected (no silent fallback)
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 503);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, false);

    // 2. Unauthenticated customer route returns 401
    const cartRes = await fetch(`${baseUrl}/api/cart`);
    assert.equal(cartRes.status, 401);

    // 3. Unauthenticated admin route returns 401
    const adminDashRes = await fetch(`${baseUrl}/api/admin/dashboard`);
    assert.equal(adminDashRes.status, 401);

    // 4. Customer registration validation rejects mismatched passwords
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test User',
        email: 'test@example.com',
        mobile: '9876543210',
        password: 'password123',
        confirmPassword: 'differentpassword',
      }),
    });
    assert.equal(regRes.status, 400);
    const regJson = await regRes.json();
    assert.equal(regJson.success, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
