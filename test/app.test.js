const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../src/app');
const { loadConfig } = require('../src/config');

const config = loadConfig({
  ADMIN_TOKEN: 'test-admin',
  SESSION_SECRET: 'test-session',
  WEATHER_API_KEY: 'test-weather',
});

let server;
let base;

before(async () => {
  server = createServer(config);
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('GET /health returns ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
});

test('POST /api/hits increments the counter', async () => {
  const before = (await (await fetch(`${base}/api/hits`)).json()).hits;
  const after = (await (await fetch(`${base}/api/hits`, { method: 'POST' })).json()).hits;
  assert.equal(after, before + 1);
});

test('unknown route returns 404', async () => {
  const res = await fetch(`${base}/nope`);
  assert.equal(res.status, 404);
});

test('GET /api/config exposes fingerprints, never secret values', async () => {
  const text = await (await fetch(`${base}/api/config`)).text();
  assert.ok(!text.includes('test-admin'));
  assert.ok(!text.includes('test-weather'));
  assert.match(JSON.parse(text).secrets.ADMIN_TOKEN.sha256, /^[0-9a-f]{8}$/);
});

test('POST /api/admin/reset requires the admin token', async () => {
  const url = `${base}/api/admin/reset`;
  assert.equal((await fetch(url, { method: 'POST' })).status, 401);
  assert.equal((await fetch(url, { method: 'POST', headers: { authorization: 'Bearer nope' } })).status, 401);
  const ok = await fetch(url, { method: 'POST', headers: { authorization: 'Bearer test-admin' } });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).hits, 0);
});

test('loadConfig fails fast and names missing secrets', () => {
  assert.throws(() => loadConfig({ ADMIN_TOKEN: 'x' }), /SESSION_SECRET, WEATHER_API_KEY/);
});
