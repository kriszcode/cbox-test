const { createServer } = require('./app');
const { startChatter } = require('./chatter');

const port = Number(process.env.PORT) || 3000;
const server = createServer();

server.listen(port, () => console.log(`cbox-test listening on :${port}`));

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
