// Tests for having a host's host server update itself (hostServerUpdate.main.ts), against a
// real host server in the test's process, whose update installs nothing (see
// MockHostServerUpdate). npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { MockHostServerUpdate } from '../../../../../../../host/src/host-server-update/mockHostServerUpdate.ts';
import { Testing } from '../../../../../../../host/src/testing.ts';
import { HostConnection } from '../../../../../lib/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../../../../lib/hostProcessNames.main.ts';
import { HostServerConnection } from '../../../../../lib/hostServerConnection.main.ts';
import { TestHostServer } from '../../../../../lib/testHostServer.main.ts';
import { HostServerUpdate } from './hostServerUpdate.main.ts';

// The app's connection to a host whose host server updates itself with update, once it has
// connected.
async function connectedTo(t: TestContext, update: MockHostServerUpdate) {
  const server = await TestHostServer.start(undefined, update);
  t.after(() => server.stop());
  const host = { id: 1, name: 'build-box', address: 'build-box', reach: 'floqix@build-box:2222 ssh-ed25519 AAAA' };
  const connection = new HostConnection(host, async () => HostServerConnection.open(await server.connectCommand(), 'container'), new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  connection.connect();
  await Testing.waitFor(() => connection.status() === 'connected');
  return { server, connection };
}

test('a host server that updates itself gives the version it has installed', async (t) => {
  // Given
  const { connection } = await connectedTo(t, new MockHostServerUpdate('1.7.0'));

  // When
  const result = await HostServerUpdate.install(connection);

  // Then
  assert.deepEqual(result, { version: '1.7.0' });
});

test("a host server that can't install the latest version says why", async (t) => {
  // Given
  const update = new MockHostServerUpdate('1.7.0');
  update.failure = new Error("Version 1.7.0 of the host server doesn't start here.");
  const { connection } = await connectedTo(t, update);

  // When
  const result = await HostServerUpdate.install(connection);

  // Then
  assert.deepEqual(result, { error: "Version 1.7.0 of the host server doesn't start here." });
});

test('a connection that drops before the host server has installed it says so', async (t) => {
  // Given
  const update = new MockHostServerUpdate('1.7.0');
  update.finish = new Promise(() => {});
  const { server, connection } = await connectedTo(t, update);
  const installing = HostServerUpdate.install(connection);
  await Testing.waitFor(() => update.installs === 1);

  // When
  await server.dropConnections();
  const result = await installing;

  // Then
  assert.deepEqual(result, { error: 'The connection to build-box dropped before it had updated.' });
});

test("a host the app can't reach says that it's offline", async (t) => {
  // Given
  const { connection } = await connectedTo(t, new MockHostServerUpdate('1.7.0'));
  await connection.close();

  // When
  const result = await HostServerUpdate.install(connection);

  // Then
  assert.deepEqual(result, { error: 'build-box is offline.' });
});
