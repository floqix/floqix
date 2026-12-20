import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Protocol } from './protocol.ts';
import { Testing } from './testing.ts';

const MAIN = fileURLToPath(new URL('./main.ts', import.meta.url));

// Runs host-server with args, with the server's socket and folder (where) in its
// environment, as the tests can't have the container's.
function hostServer(args: string[], where: { socket: string; data: string }) {
  const child = spawn(process.execPath, [MAIN, ...args], {
    env: { ...process.env, HOST_SERVER_SOCKET: where.socket, HOST_SERVER_DATA: where.data },
  });
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  let output = '';
  let errors = '';
  child.stdout.on('data', (chunk: string) => (output += chunk));
  child.stderr.on('data', (chunk: string) => (errors += chunk));
  return {
    child,
    output: () => output,
    errors: () => errors,
    // Resolves with its exit code once it has ended.
    async ended() {
      const [code] = await once(child, 'close');
      return code;
    },
  };
}

test('host-server serves, and host-server connect joins the app to it until the app lets go', async (t) => {
  const where = { socket: Testing.socketPath(), data: Testing.tempFolder() };
  const server = hostServer([], where);
  t.after(() => server.child.kill());
  await new Promise<void>((resolve, reject) => {
    server.child.stderr.on('data', () => {
      if (server.errors().includes('listening at')) resolve();
    });
    server.child.on('close', () => reject(new Error(`The server stopped: ${server.errors()}`)));
  });

  const app = hostServer(['connect'], where);
  app.child.stdin.write(`${JSON.stringify({ id: 1, method: 'hello', params: { protocol: Protocol.PROTOCOL } })}\n`);
  app.child.stdin.write(`${JSON.stringify({ id: 2, method: 'list', params: {} })}\n`);
  app.child.stdin.end();
  assert.equal(await app.ended(), 0);
  assert.deepEqual(
    app.output().trim().split('\n').map((line) => JSON.parse(line)),
    [
      { id: 1, result: { protocol: Protocol.PROTOCOL } },
      { id: 2, result: { processes: [] } },
    ],
  );

  const another = hostServer([], where);
  assert.equal(await another.ended(), 1);
  assert.match(another.errors(), /running at .* already/);
});

test('host-server connect says so when there’s no server to reach', async () => {
  const app = hostServer(['connect'], { socket: Testing.socketPath(), data: Testing.tempFolder() });
  app.child.stdin.end();
  assert.equal(await app.ended(), 1);
  assert.match(app.errors(), /can't reach the server/);
});

test('host-server turns down a command it hasn’t got', async () => {
  const app = hostServer(['dance'], { socket: Testing.socketPath(), data: Testing.tempFolder() });
  assert.equal(await app.ended(), 2);
  assert.match(app.errors(), /host-server connect/);
});
