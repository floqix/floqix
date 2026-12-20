// Tests for the dev server that `npm run dev` serves the page from (devServer.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { createLogger, type HotPayload, type Logger, type ViteDevServer } from 'vite';
import { DevServer } from './devServer.ts';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// How long a change that shouldn't reach the page is given to reach it all the same, in
// ms: several times what one that should takes.
const QUIET_MS = 2000;

// A folder laid out as the app's is, each file in a line: a page, the main process,
// Vite's config and a tsconfig.
const APP = {
  'index.html': '<script type="module" src="/src/page.js"></script>\n',
  'src/page.js': 'export const page = 1;\n',
  'main.ts': '// The main process.\n',
  'vite.config.ts': 'export default {};\n',
  'tsconfig.json': '{}\n',
};

function write(root: string, name: string, text: string) {
  fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
  fs.writeFileSync(path.join(root, name), text);
}

// A dev server for such a folder, with what it warns of, and a page connected to it as
// Vite's client in the page connects, with what the server has sent it since. The page
// has asked for its module, so the server knows the page uses it.
async function serve(t: TestContext) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-dev-server-'));
  for (const [name, text] of Object.entries(APP)) write(root, name, text);
  const warnings: string[] = [];
  const logger: Logger = { ...createLogger('silent'), warn: (message) => void warnings.push(message) };

  const server: ViteDevServer = await DevServer.create(root, { customLogger: logger, server: { port: 0 } });
  t.after(async () => {
    await server.close();
    fs.rmSync(root, { recursive: true, force: true });
  });
  await server.listen();
  const address = new URL(server.resolvedUrls?.local[0] ?? '');

  const socket = new WebSocket(`ws://${address.host}/?token=${server.config.webSocketToken}`, 'vite-hmr');
  const sent: HotPayload[] = [];
  socket.addEventListener('message', (event) => sent.push(JSON.parse(String(event.data))));
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  t.after(() => socket.close());
  await (await fetch(new URL('/src/page.js', address))).text();

  // What the server has sent that changes the page: a change swapped in, or a reload.
  const changes = () => sent.filter((payload) => payload.type === 'update' || payload.type === 'full-reload');
  // Whether the server has warned that the code the app reads as it starts has changed.
  const warned = () => warnings.some((message) => message.includes('reads as it starts has changed'));
  return { root, warned, socket, changes };
}

// Waits up to ms for condition to hold, and fails, naming what, if it doesn't. A wait
// that runs out of time isn't an assertion (see "Tests" in the coding-style skill), so it
// throws.
async function waitFor(condition: () => boolean, what: string, ms = 10_000) {
  for (const until = Date.now() + ms; !condition(); await sleep(50)) {
    if (Date.now() > until) throw new Error(`Waited ${ms} ms for ${what}`);
  }
}

test('once the main process changes, the page takes in no change and no reload', { timeout: 60_000 }, async (t) => {
  // Given
  const { root, warned, changes } = await serve(t);

  // When
  // Until then, a change to the page reaches it.
  write(root, 'src/page.js', 'export const page = 2;\n');
  await waitFor(() => changes().length > 0, 'the change to reach the page');
  write(root, 'main.ts', '// The main process, changed.\n');
  await waitFor(warned, 'the server to warn that the code changed');
  const before = changes().length;
  // Neither a change Vite swaps in, nor one it reloads the page for.
  write(root, 'src/page.js', 'export const page = 3;\n');
  write(root, 'index.html', '<script type="module" src="/src/page.js"></script>\n<p>Changed.</p>\n');
  write(root, 'tsconfig.json', '{ "compilerOptions": {} }\n');
  await sleep(QUIET_MS);

  // Then
  assert.deepEqual(changes().slice(before), []);
});

test("a change to vite.config.ts doesn't restart the server", { timeout: 60_000 }, async (t) => {
  // Given
  const { root, warned, socket } = await serve(t);

  // When
  write(root, 'vite.config.ts', "export default { define: { CHANGED: 'true' } };\n");
  await waitFor(warned, 'the server to warn that the code changed');
  write(root, 'src/page.js', 'export const page = 2;\n');
  await sleep(QUIET_MS);

  // Then
  // A restart would have closed the page's connection, and Vite's client reloads the page
  // once it can connect again.
  assert.equal(socket.readyState, WebSocket.OPEN);
});

test('a change to vite.config.ts holds the page back too', { timeout: 60_000 }, async (t) => {
  // Given
  const { root, warned, changes } = await serve(t);

  // When
  write(root, 'vite.config.ts', "export default { define: { CHANGED: 'true' } };\n");
  await waitFor(warned, 'the server to warn that the code changed');
  write(root, 'src/page.js', 'export const page = 2;\n');
  await sleep(QUIET_MS);

  // Then
  assert.deepEqual(changes(), []);
});
