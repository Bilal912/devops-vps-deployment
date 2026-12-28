import { createServer } from 'node:http';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');

const server = createServer((req, res) => {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.setHeader('x-content-type-options', 'nosniff');
  if (req.method === 'GET' && path === '/health') {
    res.writeHead(200).end(JSON.stringify({ status: 'ok' }));
  } else if (req.method === 'GET' && path === '/') {
    res.writeHead(200).end(JSON.stringify({ service: 'VPS deployment demo', version: process.env.APP_VERSION ?? 'local' }));
  } else {
    res.writeHead(404).end(JSON.stringify({ error: 'Not found' }));
  }
});
server.requestTimeout = 15000;
server.headersTimeout = 10000;
server.listen(port, host, () => console.log(JSON.stringify({ event: 'listening', host, port })));
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    const deadline = setTimeout(() => process.exit(1), 8000);
    deadline.unref();
    server.close(() => { clearTimeout(deadline); process.exit(0); });
  });
}
