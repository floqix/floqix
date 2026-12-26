// Tests for the dev server that `npm run dev` serves the page from (devServer.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { DevServerUnderTest } from './devServerUnderTest.ts';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// How long a change that shouldn't reach the page is given to reach it all the same, in
// ms: several times what one that should takes.
const QUIET_MS = 2000;

// A repository laid out as the app's is, each file in a line: in app/ui/, a page, the main
// process, Vite's config and a tsconfig; and in app/host/, the host server's code that the
// main process runs too.
const REPOSITORY = {
  'app/ui/index.html': '<script type="module" src="/src/page.js"></script>\n',
  'app/ui/src/page.js': 'export const page = 1;\n',
  'app/ui/main.ts': '// The main process.\n',
  'app/ui/vite.config.ts': 'export default {};\n',
  'app/ui/tsconfig.json': '{}\n',
  'app/host/src/worktrees/worktrees.ts': "// The forks' worktrees.\n",
};

function write(root: string, name: string, text: string) {
  fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
  fs.writeFileSync(path.join(root, name), text);
}

// A dev server for the app in such a repository, for the test t, with a page connected to
// it (see DevServerUnderTest).
async function serve(t: TestContext) {
  const repository = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-dev-server-'));
  for (const [name, text] of Object.entries(REPOSITORY)) write(repository, name, text);
  const served = await DevServerUnderTest.start(t, path.join(repository, 'app', 'ui'));
  t.after(() => fs.rmSync(repository, { recursive: true, force: true }));
  return served;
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
  const served = await serve(t);

  // When
  // Until then, a change to the page reaches it.
  write(served.root, 'src/page.js', 'export const page = 2;\n');
  await waitFor(() => served.changes().length > 0, 'the change to reach the page');
  write(served.root, 'main.ts', '// The main process, changed.\n');
  await waitFor(served.warned, 'the server to warn that the code changed');
  const before = served.changes().length;
  // Neither a change Vite swaps in, nor one it reloads the page for.
  write(served.root, 'src/page.js', 'export const page = 3;\n');
  write(served.root, 'index.html', '<script type="module" src="/src/page.js"></script>\n<p>Changed.</p>\n');
  write(served.root, 'tsconfig.json', '{ "compilerOptions": {} }\n');
  await sleep(QUIET_MS);

  // Then
  assert.deepEqual(served.changes().slice(before), []);
});

test("a change to the host server's code that the main process runs holds the page back too", { timeout: 60_000 }, async (t) => {
  // Given
  const served = await serve(t);

  // When
  write(served.root, '../host/src/worktrees/worktrees.ts', "// The forks' worktrees, changed.\n");
  await waitFor(served.warned, 'the server to warn that the code changed');
  write(served.root, 'src/page.js', 'export const page = 2;\n');
  await sleep(QUIET_MS);

  // Then
  assert.deepEqual(served.changes(), []);
});

test("a change to vite.config.ts doesn't restart the server", { timeout: 60_000 }, async (t) => {
  // Given
  const served = await serve(t);

  // When
  write(served.root, 'vite.config.ts', "export default { define: { CHANGED: 'true' } };\n");
  await waitFor(served.warned, 'the server to warn that the code changed');
  write(served.root, 'src/page.js', 'export const page = 2;\n');
  await sleep(QUIET_MS);

  // Then
  // A restart would have closed the page's connection, and Vite's client reloads the page
  // once it can connect again.
  assert.equal(served.socket.readyState, WebSocket.OPEN);
});

test('a change to vite.config.ts holds the page back too', { timeout: 60_000 }, async (t) => {
  // Given
  const served = await serve(t);

  // When
  write(served.root, 'vite.config.ts', "export default { define: { CHANGED: 'true' } };\n");
  await waitFor(served.warned, 'the server to warn that the code changed');
  write(served.root, 'src/page.js', 'export const page = 2;\n');
  await sleep(QUIET_MS);

  // Then
  assert.deepEqual(served.changes(), []);
});
