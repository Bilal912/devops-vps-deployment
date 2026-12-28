import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';

test('service responds to health and rejects unknown routes', async () => {
  const probe = createServer();
  probe.listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const child = spawn(process.execPath, ['app/server.mjs'], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  try {
    const [data] = await once(child.stdout, 'data', { signal: AbortSignal.timeout(5000) });
    assert.match(String(data), /listening/);
    const base = 'http://127.0.0.1:' + port;
    assert.deepEqual(await (await fetch(base + '/health')).json(), { status: 'ok' });
    assert.equal((await fetch(base + '/')).status, 200);
    assert.equal((await fetch(base + '/missing')).status, 404);
    assert.equal((await fetch(base + '/health', { method: 'POST' })).status, 404);
  } finally {
    child.kill('SIGTERM');
    await once(child, 'exit');
  }
});
