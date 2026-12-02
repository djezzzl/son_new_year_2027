import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('LAN host works with the default port and private files are not served', async t => {
  const server = spawn(process.execPath, ['scripts/serve.js', '--host', '0.0.0.0'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  t.after(() => server.kill());
  const output = await Promise.race([
    once(server.stdout, 'data').then(([data]) => data.toString()),
    once(server, 'exit').then(([code]) => `Exited with ${code}`),
  ]);
  assert.match(output, /Workshop ready at http:\/\/0\.0\.0\.0:4173/);
  assert.equal((await fetch('http://127.0.0.1:4173/')).status, 200);
  for (const path of ['/.git/config', '/package.json', '/src/../.git/config', '/%E0%A4%A']) {
    const response = await fetch(`http://127.0.0.1:4173${path}`);
    assert.ok(response.status >= 400, `${path} must not be served`);
  }
  const partial = await fetch('http://127.0.0.1:4173/styles.css', { headers: { Range: 'bytes=0-9' } });
  assert.equal(partial.status, 206);
  assert.equal((await partial.text()).length, 10);
  assert.match(partial.headers.get('content-range'), /^bytes 0-9\/\d+$/);
  const invalidRange = await fetch('http://127.0.0.1:4173/styles.css', { headers: { Range: 'bytes=999999999-' } });
  assert.equal(invalidRange.status, 416);
});
