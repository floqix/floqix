// Tests for reading the files that a session's Claude names (sessionFiles.main.ts), on the local
// machine, from a real host server in the test's process (see TestHostServer), and from a mock of
// one that's older, or slow. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Testing } from '../../../../../../../host/src/testing.ts';
import { HostConnection } from '../../../../../lib/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../../../../lib/hostProcessNames.main.ts';
import { HostServerConnection, type ConnectCommand } from '../../../../../lib/hostServerConnection.main.ts';
import type { MockHost } from '../../../../../lib/interfaces/MockHost.main.ts';
import { MockAccount } from '../../../../../lib/mockAccount.main.ts';
import { MockHostServer } from '../../../../../lib/mock-host-server/mockHostServer.main.ts';
import { TestHostServer } from '../../../../../lib/testHostServer.main.ts';
import { SessionFiles } from './sessionFiles.main.ts';

// The app's connection to a host that command joins it to, once it has connected.
async function connectedTo(t: TestContext, command: () => Promise<ConnectCommand>) {
  const host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
  const connection = new HostConnection(host, async () => HostServerConnection.open(await command(), 'container'), new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  connection.connect();
  await Testing.waitFor(() => connection.status() === 'connected');
  return connection;
}

test("a file on the local machine is read by its path from the session's folder", async (t) => {
  // Given
  const folder = Testing.tempFolder();
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  fs.writeFileSync(path.join(folder, 'notes.txt'), 'Slugs ate the lettuce.\n');

  // When
  const file = await new SessionFiles(folder).read('notes.txt');

  // Then
  assert.deepEqual(file, { text: 'Slugs ate the lettuce.\n' });
});

test('a file on a host is read by its host server, and one that is not there is not found', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const files = new SessionFiles(server.folder, await connectedTo(t, () => server.connectCommand()));
  fs.writeFileSync(path.join(server.folder, 'notes.txt'), 'Slugs ate the lettuce.\n');

  // When
  const read = await Promise.all([files.read('notes.txt'), files.read(path.join(server.folder, 'gone.txt'))]);

  // Then
  assert.deepEqual(read, [{ text: 'Slugs ate the lettuce.\n' }, { unavailable: 'not-found' }]);
});

test('a host server from before it could read one is outdated', async (t) => {
  // Given
  const connection = await connectedTo(t, async () => new MockHostServer({ account: new MockAccount(), old: true }));

  // When
  const file = await new SessionFiles('/workspace', connection).read('/workspace/notes.txt');

  // Then
  assert.deepEqual(file, { unavailable: 'outdated' });
});

test("a file on a host that's offline can't be read", async (t) => {
  // Given
  const connection = await connectedTo(t, async () => new MockHostServer({ account: new MockAccount() }));
  await connection.close();

  // When
  const file = await new SessionFiles('/workspace', connection).read('/workspace/notes.txt');

  // Then
  assert.deepEqual(file, { unavailable: 'unreadable' });
});

test("a file that hasn't come in time is taken as one that can't be read", async (t) => {
  // Given
  const host: MockHost = { account: new MockAccount() };
  const connection = await connectedTo(t, async () => new MockHostServer(host));
  host.paceMs = 200;
  t.mock.timers.enable({ apis: ['setTimeout'] });

  // When
  const reading = new SessionFiles('/workspace', connection).read('/workspace/notes.txt');
  t.mock.timers.tick(2500);

  // Then
  assert.deepEqual(await reading, { unavailable: 'unreadable' });
});
