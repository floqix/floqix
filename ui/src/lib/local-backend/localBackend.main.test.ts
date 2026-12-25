// Tests for the app's local backend (localBackend.main.ts), each with a backend of its own, a
// real program that this Node runs, and the mock claude that the host server's own tests run
// (see MockClaudeProgram), started as the app has the backend start claude. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Testing } from '../../../../host/src/testing.ts';
import { HostClaudeCli } from '../host-claude-cli/hostClaudeCli.main.ts';
import { HostConnection } from '../host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../hostProcessNames.main.ts';
import { BackendProgram } from './backendProgram.main.ts';
import { LocalBackend } from './localBackend.main.ts';

const HOST = path.join(import.meta.dirname, '..', '..', '..', '..', 'host', 'src');
const MOCK_CLAUDE = fileURLToPath(new URL('../../../../host/src/claude-cli/mock-claude-cli/mockClaudeProgram.ts', import.meta.url));
const NAMES = new HostProcessNames('0123abcd');

// What the mock claude is run with.
const CLAUDE = { program: process.execPath, env: { ...(process.env as Record<string, string>), FLOWER: 'poppy' } };

// The backend of an app whose build is build, with its files in folder.
function backendIn(folder: string, build = 'one') {
  return new LocalBackend({ folder, program: BackendProgram.of(process.execPath, path.join(HOST, 'main.ts'), {}), build });
}

// A folder for a test's backend, which is stopped once the test is done.
function backendFolder(t: TestContext) {
  const folder = Testing.tempFolder();
  t.after(async () => {
    await backendIn(folder).stop();
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10 });
  });
  return folder;
}

// The names of the processes running in the backend in folder, as an app of the build build
// finds them once it has connected.
async function runningIn(folder: string, build?: string) {
  const connection = await backendIn(folder, build).open();
  const { processes } = await connection.request('list', {});
  connection.close();
  return processes.filter((each) => each.running).map((each) => each.process);
}

// An app of the build one starts a claude named chat in the backend in folder, and closes.
async function leaveClaude(folder: string) {
  const connection = await backendIn(folder).open();
  await connection.request('start', { process: 'chat', args: [MOCK_CLAUDE], cwd: folder, claude: CLAUDE });
  connection.close();
}

// The build that answers an app of the build build in folder.
async function buildAnswering(folder: string, build: string) {
  const connection = await backendIn(folder, build).open();
  connection.close();
  return connection.build;
}

// A claude that a chat works with through the backend, and what it prints.
function chatClaude(t: TestContext, backend: LocalBackend, folder: string) {
  const connection = new HostConnection(HostConnection.LOCAL_MACHINE, () => backend.open(), NAMES);
  t.after(() => connection.close());
  connection.connect();
  const claude = new HostClaudeCli(connection, NAMES.newName('tab1'), [MOCK_CLAUDE], folder, { claude: CLAUDE });
  const printed: string[] = [];
  claude.on('stdout', (text) => printed.push(text));
  return { claude, printed };
}

test('a claude in the backend runs in the environment the app gives', async (t) => {
  // Given
  const folder = backendFolder(t);
  const { claude, printed } = chatClaude(t, backendIn(folder), folder);

  // When
  claude.write('env FLOWER\n');
  await Testing.waitFor(() => printed.join('').includes('"env"'), 25_000);

  // Then
  assert.match(printed.join(''), /\{"env":"poppy"\}/);
});

test("a claude in the backend has a process ID, for the app to measure it by", async (t) => {
  // Given
  const folder = backendFolder(t);
  const { claude, printed } = chatClaude(t, backendIn(folder), folder);

  // When
  await Testing.waitFor(() => printed.length > 0 && claude.pid() !== undefined, 25_000);

  // Then
  assert.equal(typeof claude.pid(), 'number');
});

test('a claude goes on in the backend once the app has closed, for the next to find', async (t) => {
  // Given
  const folder = backendFolder(t);
  await leaveClaude(folder);

  // When
  const running = await runningIn(folder);

  // Then
  assert.deepEqual(running, ['chat']);
});

test('another version of the app replaces the backend when nothing runs there', async (t) => {
  // Given
  const folder = backendFolder(t);
  await runningIn(folder);

  // When
  const build = await buildAnswering(folder, 'two');

  // Then
  assert.equal(build, 'two');
});

test('another version of the app keeps the backend while a claude runs there', async (t) => {
  // Given
  const folder = backendFolder(t);
  await leaveClaude(folder);

  // When
  const build = await buildAnswering(folder, 'two');

  // Then
  assert.equal(build, 'one');
});

test('stopping the backend ends the claudes there', async (t) => {
  // Given
  const folder = backendFolder(t);
  await leaveClaude(folder);

  // When
  await backendIn(folder).stop();
  const running = await runningIn(folder);

  // Then
  assert.deepEqual(running, []);
});

test('two apps that start the backend at once share one', async (t) => {
  // Given
  const folder = backendFolder(t);
  // Made first, as the first to need the address makes it.
  const apps = [backendIn(folder), backendIn(folder)];

  // When
  const connections = await Promise.all(apps.map((app) => app.open()));
  await connections[0]?.request('start', { process: 'chat', args: [MOCK_CLAUDE], cwd: folder, claude: CLAUDE });
  const listed = await connections[1]?.request('list', {});
  for (const connection of connections) connection.close();

  // Then
  assert.deepEqual(listed?.processes.map((each) => each.process), ['chat']);
});

test("a claude says so when the backend can't start", async (t) => {
  // Given
  const folder = backendFolder(t);
  const connection = new HostConnection(HostConnection.LOCAL_MACHINE, () => Promise.reject(new Error("It didn't start.")), NAMES);
  t.after(() => connection.close());
  const claude = new HostClaudeCli(connection, NAMES.newName('tab1'), [], folder, { claude: CLAUDE });
  const failed = new Promise<Error>((resolve) => claude.once('error', resolve));

  // When
  connection.connect();
  const error = await failed;

  // Then
  assert.equal(error.message, "Floqix's local backend isn't running: It didn't start.");
});
