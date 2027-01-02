// HostServerConnection, against a real host server in the test's process, joined through
// host-server connect, as docker exec and ssh join one on a host (see TestHostServer).
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { TestSocket } from '../../../host/src/test-helpers/testSocket.ts';
import { MockClaudeCli } from '../../../host/src/host-server/claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { MockHostServerUpdater } from '../../../host/src/host-server/host-server-updater/mockHostServerUpdater.ts';
import { EventRecorder } from '../../../host/src/test-helpers/eventRecorder.ts';
import { HostServerConnection } from './hostServerConnection.main.ts';
import { TestHostServer } from './testHostServer.main.ts';

// A host server, and a connection to it, both ended once the test is done.
async function connected(t: TestContext) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const connection = await HostServerConnection.open(await server.connectCommand(), 'container');
  t.after(() => connection.close());
  return { server, connection };
}

test('open resolves once the host server has answered hello, with the connection open', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const command = await server.connectCommand();

  // When
  const connection = await HostServerConnection.open(command, 'container');
  t.after(() => connection.close());

  // Then
  assert.equal(connection.isClosed(), false);
});

test("open rejects with what the connect command said when it couldn't reach the server", async () => {
  // Given
  // host-server connect, as on a host whose server isn't running.
  const hostServer = fileURLToPath(new URL('../../../host/src/main.ts', import.meta.url));
  const command = spawn(process.execPath, [hostServer, 'connect'], { env: { ...process.env, HOST_SERVER_SOCKET: TestSocket.newPath() } });
  await once(command, 'spawn');

  // When
  const opening = HostServerConnection.open(command, 'container');

  // Then
  await assert.rejects(opening, /can't reach the server/);
});

test("open leaves a connect command that couldn't reach the server to end by itself, with its own exit code", async () => {
  // Given
  // It ends a moment after its output has closed, as ssh does.
  const program = "require('node:fs').closeSync(1); setTimeout(() => process.exit(7), 300)";
  const command = spawn(process.execPath, ['-e', program]);
  await once(command, 'spawn');
  const ended = once(command, 'close');

  // When
  await HostServerConnection.open(command, 'container').catch(() => {});

  // Then
  assert.deepEqual(await ended, [7, null]);
});

test('open rejects when the host server runs on another kind of host than expected', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const command = await server.connectCommand();

  // When
  const opening = HostServerConnection.open(command, 'ssh-host');

  // Then
  await assert.rejects(opening, /This is Floqix's container, not an SSH host/);
});

test('knows whether the host server can update itself, as it says in hello', async (t) => {
  // Given
  const servers = await Promise.all([undefined, new MockHostServerUpdater('1.7.0')].map((updater) => TestHostServer.start(undefined, updater)));
  for (const server of servers) t.after(() => server.stop());

  // When
  const connections = await Promise.all(servers.map(async (server) => HostServerConnection.open(await server.connectCommand(), 'container')));
  for (const connection of connections) t.after(() => connection.close());

  // Then
  assert.deepEqual(connections.map((connection) => connection.updatesItself()), [false, true]);
});

test("a request resolves with the host server's answer", async (t) => {
  // Given
  const { connection } = await connected(t);

  // When
  const answer = await connection.request('list', {});

  // Then
  assert.deepEqual(answer, { processes: [] });
});

test('a request the host server rejects fails, saying why', async (t) => {
  // Given
  const { connection } = await connected(t);

  // When
  const attaching = connection.request('attach', { process: 'nobody', after: 0 });

  // Then
  await assert.rejects(attaching, /There's no process named nobody/);
});

test('hands on the events of a process the connection starts, as they come', async (t) => {
  // Given
  const { server, connection } = await connected(t);
  const recorder = new EventRecorder();
  connection.onEvent((event) => recorder.add([event]));

  // When
  await connection.request('start', { process: 'first', args: ['-p'], cwd: server.folder });
  await recorder.untilPrinted(1);

  // Then
  const started = MockClaudeCli.readStart(recorder.printed());
  const how = { args: started.args, cwd: fs.realpathSync(started.cwd) };
  assert.deepEqual(how, { args: ['-p'], cwd: fs.realpathSync(server.folder) });
});

test('a request still waiting as the connection closes rejects with why it ended', async (t) => {
  // Given
  const { connection } = await connected(t);
  const listing = connection.request('list', {});

  // When
  connection.close();

  // Then
  await assert.rejects(listing, /The connection to the host server was closed/);
});

test('says how long nothing has come from the host server', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'] });
  const { connection } = await connected(t);

  // When
  t.mock.timers.tick(12_000);

  // Then
  assert.equal(connection.silentFor(), 12_000);
});

test('anything that comes from the host server ends its silence', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'] });
  const { connection } = await connected(t);
  t.mock.timers.tick(12_000);

  // When
  await connection.request('list', {});

  // Then
  assert.equal(connection.silentFor(), 0);
});

test("the time that a big request takes to go to the host server over a slow network isn't silence", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'] });
  const { connection } = await connected(t);
  t.mock.timers.tick(12_000);

  // When
  // 160 KB, at 16 KB a second. There's no such process to write it to, which it answers.
  const writing = connection.request('write', { process: 'claude', input: 1, data: 'x'.repeat(160 * 1024) });
  const silence = connection.silentFor();
  await writing.catch(() => {});

  // Then
  assert.equal(silence, 2000);
});

test('says it has closed once its command has ended, as when the network drops', async (t) => {
  // Given
  const { server, connection } = await connected(t);
  const closed = new Promise<void>((resolve) => connection.onClose(resolve));

  // When
  await server.dropConnections();
  await closed;

  // Then
  assert.equal(connection.isClosed(), true);
});
