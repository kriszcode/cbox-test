const { createServer } = require('./app');

const port = Number(process.env.PORT) || 3000;
const server = createServer();

server.listen(port, () => console.log(`cbox-test listening on :${port}`));

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    console.log(`${sig} received, shutting down`);
    server.close(() => process.exit(0));
  });
}
