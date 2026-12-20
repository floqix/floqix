import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Protocol } from './protocol.ts';
import { Testing } from './testing.ts';

const MAIN = fileURLToPath(new URL('./main.ts', import.meta.url));

// What the app asks the server here: hello, with the server's protocol, and then the list
// of its processes.
const REQUESTS = [
  { id: 1, method: 'hello', params: { protocol: Protocol.PROTOCOL } },
  { id: 2, method: 'list', params: {} },
];

// A socket and a folder for a server of the test's own (where), which no server is at yet.
function place() {
  return { socket: Testing.socketPath(), data: Testing.tempFolder() };
}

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

// Runs host-server, to serve at where, and resolves once it says it's listening. It's
// ended when the test t ends.
async function serving(t: TestContext, where: { socket: string; data: string }) {
  const server = hostServer([], where);
  t.after(() => server.child.kill());
  await new Promise<void>((resolve, reject) => {
    server.child.stderr.on('data', () => {
      if (server.errors().includes('listening at')) resolve();
    });
    server.child.on('close', () => reject(new Error(`The server stopped: ${server.errors()}`)));
  });
}

// Runs host-server connect at where, as the app does: it sends REQUESTS, and then lets go,
// ending its input.
function connect(where: { socket: string; data: string }) {
  const app = hostServer(['connect'], where);
  for (const request of REQUESTS) app.child.stdin.write(`${JSON.stringify(request)}\n`);
  app.child.stdin.end();
  return app;
}

test('host-server connect joins the app to the server, which answers it', async (t) => {
  // Given
  const where = place();
  await serving(t, where);

  // When
  const app = connect(where);
  await app.ended();
  const answers = app.output().trim().split('\n').map((line) => JSON.parse(line));

  // Then
  const expected = [
    { id: 1, result: { protocol: Protocol.PROTOCOL } },
    { id: 2, result: { processes: [] } },
  ];
  assert.deepEqual(answers, expected);
});

test('host-server connect ends, with code 0, once the app lets go', async (t) => {
  // Given
  const where = place();
  await serving(t, where);

  // When
  const code = await connect(where).ended();

  // Then
  assert.equal(code, 0);
});

test('host-server won’t serve where a server runs already', async (t) => {
  // Given
  const where = place();
  await serving(t, where);
  // An app that came and went, after which the server goes on serving.
  await connect(where).ended();

  // When
  const code = await hostServer([], where).ended();

  // Then
  assert.equal(code, 1);
});

test('host-server says so when a server runs already where it would serve', async (t) => {
  // Given
  const where = place();
  await serving(t, where);
  // An app that came and went, after which the server goes on serving.
  await connect(where).ended();

  // When
  const another = hostServer([], where);
  await another.ended();

  // Then
  assert.match(another.errors(), /running at .* already/);
});

test('host-server connect ends with code 1 when there’s no server to reach', async () => {
  // Given
  const where = place();

  // When
  const app = hostServer(['connect'], where);
  app.child.stdin.end();
  const code = await app.ended();

  // Then
  assert.equal(code, 1);
});

test('host-server connect says so when there’s no server to reach', async () => {
  // Given
  const where = place();

  // When
  const app = hostServer(['connect'], where);
  app.child.stdin.end();
  await app.ended();

  // Then
  assert.match(app.errors(), /can't reach the server/);
});

test('host-server ends with code 2 given a command it hasn’t got', async () => {
  // Given
  const where = place();

  // When
  const code = await hostServer(['dance'], where).ended();

  // Then
  assert.equal(code, 2);
});

test('host-server turns down a command it hasn’t got, saying which it has', async () => {
  // Given
  const where = place();

  // When
  const app = hostServer(['dance'], where);
  await app.ended();

  // Then
  assert.match(app.errors(), /host-server connect/);
});
