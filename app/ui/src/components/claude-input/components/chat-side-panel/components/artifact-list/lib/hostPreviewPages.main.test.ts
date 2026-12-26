// Tests for reading the page of a preview Claude made on a host (hostPreviewPages.main.ts),
// from a real host server in the test's process (see TestHostServer), and from a mock of an
// older one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Testing } from '../../../../../../../../../host/src/testing.ts';
import { HostConnection } from '../../../../../../../lib/host-clients/host-client/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../../../../../../lib/host-clients/host-client/hostProcessNames.main.ts';
import { HostServerConnection, type ConnectCommand } from '../../../../../../../lib/hostServerConnection.main.ts';
import { MockAccount } from '../../../../../../../lib/mockAccount.main.ts';
import { MockHostServer } from '../../../../../../../lib/mock-host-server/mockHostServer.main.ts';
import { TestHostServer } from '../../../../../../../lib/testHostServer.main.ts';
import { HostPreviewPages } from './hostPreviewPages.main.ts';

// The app's connection to a host that command joins it to, once it has connected.
async function connectedTo(t: TestContext, command: () => Promise<ConnectCommand>) {
  const host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
  const connection = new HostConnection(host, async () => HostServerConnection.open(await command(), 'container'), new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  connection.connect();
  await Testing.waitFor(() => connection.status() === 'connected');
  return connection;
}

// A host server, and the app's connection to it.
async function hostServer(t: TestContext) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  return { server, connection: await connectedTo(t, () => server.connectCommand()) };
}

test('a page of many MB is read whole from its file on the host', async (t) => {
  // Given
  const { server, connection } = await hostServer(t);
  const file = path.join(server.folder, 'pricing.html');
  const html = `<h1>10 €</h1>\n${'<p>"é"</p>\n'.repeat(1_000_000)}`;
  fs.writeFileSync(file, html);

  // When
  const page = await HostPreviewPages.read(connection, file);

  // Then
  // Compared here, as a failure would otherwise print both pages.
  assert.ok(page.html === html);
});

test("a page that isn't on the host is not found", async (t) => {
  // Given
  const { server, connection } = await hostServer(t);

  // When
  const page = await HostPreviewPages.read(connection, path.join(server.folder, 'gone.html'));

  // Then
  assert.deepEqual(page, { unavailable: 'not-found' });
});

test('a host server from before it could read pages is outdated', async (t) => {
  // Given
  const connection = await connectedTo(t, async () => new MockHostServer({ account: new MockAccount(), old: true }));

  // When
  const page = await HostPreviewPages.read(connection, '/workspace/pricing.html');

  // Then
  assert.deepEqual(page, { unavailable: 'outdated' });
});

test("a host the app can't reach, or no longer has, is offline", async (t) => {
  // Given
  const { connection } = await hostServer(t);
  await connection.close();

  // When
  const pages = await Promise.all([connection, undefined].map((each) => HostPreviewPages.read(each, '/workspace/pricing.html')));

  // Then
  assert.deepEqual(pages, [{ unavailable: 'offline' }, { unavailable: 'offline' }]);
});
