const assert = require('assert');
const http = require('http');
const { test } = require('node:test');
const WebSocket = require('ws');
const { parseFlags, nextRelease, isCompatible, mergeSettings, createApp, createLiveServer } = require('../src');

test('parseFlags reads env, dry-run and positional arguments', () => {
  assert.deepStrictEqual(parseFlags(['--env', 'prod', '--dry-run', 'api']), { env: 'prod', dryRun: true, rest: ['api'] });
  assert.strictEqual(parseFlags([]).env, 'staging');
});

test('nextRelease bumps versions and rejects garbage', () => {
  assert.strictEqual(nextRelease('1.4.2', 'minor'), '1.5.0');
  assert.strictEqual(nextRelease('1.4.2', 'patch'), '1.4.3');
  assert.throws(() => nextRelease('banana', 'patch'));
  assert.ok(isCompatible('1.5.0', '^1.2.0'));
  assert.ok(!isCompatible('2.0.0', '^1.2.0'));
});

test('mergeSettings merges deeply without touching the defaults', () => {
  const defaults = { db: { host: 'localhost', port: 5432 }, tags: ['a'] };
  const merged = mergeSettings(defaults, { db: { port: 6543 } });
  assert.deepStrictEqual(merged.db, { host: 'localhost', port: 6543 });
  assert.strictEqual(defaults.db.port, 5432);
});

test('health endpoint and live socket answer', async () => {
  const server = http.createServer(createApp({ version: '1.0.0' }));
  const wss = createLiveServer(server);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const body = await (await fetch(`http://127.0.0.1:${port}/health`)).json();
  assert.deepStrictEqual(body, { ok: true, version: '1.0.0' });
  const hello = await new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}`);
    ws.on('message', (data) => { resolve(JSON.parse(data)); ws.close(); });
    ws.on('error', reject);
  });
  assert.deepStrictEqual(hello, { type: 'hello' });
  wss.close();
  await new Promise((resolve) => server.close(resolve));
});
