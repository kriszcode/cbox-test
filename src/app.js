const http = require('node:http');
const os = require('node:os');
const { describeConfig, safeEqual } = require('./config');

const startedAt = Date.now();
let hits = 0;

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function html(res, body) {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(body);
}

function page(config) {
  return `<!doctype html>
<html lang="hu">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${config.appName}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 3rem auto; padding: 0 1rem; }
    code { background: #8882; padding: .1em .3em; border-radius: 4px; }
    button { font-size: 1rem; padding: .4em 1em; }
  </style>
</head>
<body>
  <h1>${config.appName} 👋</h1>
  <p>Pici Node.js app a cbox funkciók teszteléséhez.</p>
  <p>Host: <code>${os.hostname()}</code> · Node: <code>${process.version}</code></p>
  <p>Látogatások: <strong id="hits">…</strong></p>
  <button id="btn">Számláló +1</button>
  <script>
    const el = document.getElementById('hits');
    const load = () => fetch('/api/hits').then(r => r.json()).then(d => el.textContent = d.hits);
    document.getElementById('btn').onclick = () =>
      fetch('/api/hits', { method: 'POST' }).then(r => r.json()).then(d => el.textContent = d.hits);
    load();
  </script>
</body>
</html>`;
}

function createServer(config) {
  return http.createServer((req, res) => {
    const t0 = process.hrtime.bigint();
    res.on('finish', () => {
      if (process.env.NODE_ENV === 'test') return;
      const ms = Number(process.hrtime.bigint() - t0) / 1e6;
      console.log(`${new Date().toISOString()} HTTP  ${req.method} ${req.url} ${res.statusCode} ${ms.toFixed(1)}ms`);
    });
    const { pathname } = new URL(req.url, 'http://localhost');

    if (req.method === 'GET' && pathname === '/') return html(res, page(config));
    if (req.method === 'GET' && pathname === '/health') {
      return json(res, 200, { status: 'ok', uptimeMs: Date.now() - startedAt });
    }
    if (pathname === '/api/hits') {
      if (req.method === 'POST') hits++;
      if (req.method === 'GET' || req.method === 'POST') return json(res, 200, { hits });
      return json(res, 405, { error: 'method not allowed' });
    }
    if (req.method === 'GET' && pathname === '/api/config') {
      return json(res, 200, describeConfig(config));
    }
    if (pathname === '/api/admin/reset') {
      if (req.method !== 'POST') return json(res, 405, { error: 'method not allowed' });
      const token = (req.headers.authorization || '').replace(/^Bearer /, '');
      if (!safeEqual(token, config.adminToken)) return json(res, 401, { error: 'unauthorized' });
      hits = 0;
      return json(res, 200, { hits });
    }
    if (req.method === 'GET' && pathname === '/api/info') {
      return json(res, 200, { hostname: os.hostname(), node: process.version, pid: process.pid });
    }
    json(res, 404, { error: 'not found' });
  });
}

module.exports = { createServer };
