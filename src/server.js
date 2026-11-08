const { createServer } = require('./app');
const { startChatter } = require('./chatter');
const { loadEnvFile, loadConfig, describeConfig } = require('./config');

const envFile = loadEnvFile();
let config;
try {
  config = loadConfig();
} catch (err) {
  console.error(`FATAL ${err.message} (env file: ${envFile || 'none'})`);
  process.exit(1);
}

const { secrets } = describeConfig(config);
console.log(`config loaded from ${envFile || 'process env'}`);
for (const [key, s] of Object.entries(secrets)) {
  console.log(`  ${key.padEnd(15)} sha256:${s.sha256} len=${s.length}`);
}

const port = Number(process.env.PORT) || 3000;
const server = createServer(config);

server.listen(port, () => console.log(`${config.appName} listening on :${port}`));

const stopChatter =
  process.env.CHATTER === 'off'
    ? () => {}
    : startChatter({
        minMs: Number(process.env.CHATTER_MIN_MS) || 500,
        maxMs: Number(process.env.CHATTER_MAX_MS) || 3000,
      });

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    console.log(`${sig} received, shutting down`);
    stopChatter();
    server.close(() => process.exit(0));
  });
}
