// Folyamatos, változatos "zaj" a konténer-loghoz — a cbox log-nézet teszteléséhez.

const LEVELS = [
  ['debug', 30],
  ['info', 45],
  ['warn', 17],
  ['error', 8],
];

const USERS = ['anna', 'bence', 'csilla', 'dani', 'eszter', 'feri', 'gabi', 'kriszcode'];
const PATHS = ['/api/orders', '/api/users', '/api/cart', '/login', '/search', '/api/reports/42'];
const QUEUES = ['emails', 'thumbnails', 'invoices', 'webhooks'];
const CITIES = ['Budapest', 'Debrecen', 'Szeged', 'Pécs', 'Győr', 'Miskolc'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const id = () => Math.random().toString(36).slice(2, 10);

const MESSAGES = {
  debug: [
    () => `cache ${pick(['hit', 'miss'])} key=user:${rand(1, 999)} ttl=${rand(10, 600)}s`,
    () => `sql SELECT * FROM orders WHERE id=${rand(1000, 9999)} (${rand(1, 40)}ms)`,
    () => `gc minor pause=${rand(1, 15)}ms heap=${rand(20, 120)}MB`,
    () => `feature flag "${pick(['new-checkout', 'dark-mode', 'beta-search'])}" = ${pick(['on', 'off'])}`,
  ],
  info: [
    () => `${pick(USERS)} logged in from ${pick(CITIES)}`,
    () => `${pick(['GET', 'POST', 'PUT', 'DELETE'])} ${pick(PATHS)} 200 ${rand(3, 250)}ms`,
    () => `order #${rand(10000, 99999)} placed by ${pick(USERS)}, total ${rand(990, 89990)} Ft`,
    () => `job ${id()} on queue "${pick(QUEUES)}" finished in ${rand(50, 4000)}ms`,
    () => `weather sync: ${pick(CITIES)} ${rand(-5, 32)}°C`,
    () => `☕ coffee level at ${rand(0, 100)}%`,
  ],
  warn: [
    () => `slow request ${pick(PATHS)} took ${rand(1200, 6000)}ms`,
    () => `queue "${pick(QUEUES)}" backlog growing: ${rand(100, 5000)} pending`,
    () => `retrying upstream call (attempt ${rand(2, 5)}/5)`,
    () => `memory usage high: ${rand(75, 95)}%`,
    () => `deprecated API ${pick(PATHS)} called by client ${id()}`,
  ],
  error: [
    () => `${pick(['POST', 'GET'])} ${pick(PATHS)} 500 — ECONNREFUSED 10.0.${rand(0, 9)}.${rand(2, 250)}:5432`,
    () => `payment ${id()} declined: ${pick(['insufficient funds', 'card expired', 'fraud check failed'])}`,
    () => `job ${id()} on queue "${pick(QUEUES)}" failed: TimeoutError after ${rand(30, 120)}s`,
    () => `unhandled: TypeError: Cannot read properties of undefined (reading '${pick(['id', 'name', 'price'])}')`,
  ],
};

function pickLevel() {
  let r = Math.random() * 100;
  for (const [level, weight] of LEVELS) {
    if ((r -= weight) < 0) return level;
  }
  return 'info';
}

function line(level, msg) {
  const ts = new Date().toISOString();
  const tag = level.toUpperCase().padEnd(5);
  const out = level === 'error' || level === 'warn' ? console.error : console.log;
  out(`${ts} ${tag} [req=${id()}] ${msg}`);
}

function startChatter({ minMs = 500, maxMs = 3000 } = {}) {
  let timer;
  const tick = () => {
    const level = pickLevel();
    line(level, pick(MESSAGES[level])());
    // néha egy kis "burst", hogy életszerűbb legyen
    if (Math.random() < 0.1) {
      for (let i = 0, n = rand(2, 5); i < n; i++) line('debug', pick(MESSAGES.debug)());
    }
    timer = setTimeout(tick, rand(minMs, maxMs));
  };
  timer = setTimeout(tick, rand(minMs, maxMs));
  return () => clearTimeout(timer);
}

module.exports = { startChatter };
