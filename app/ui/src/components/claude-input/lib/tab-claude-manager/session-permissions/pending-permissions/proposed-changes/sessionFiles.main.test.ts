// Tests for reading the files that a session's Claude names (sessionFiles.main.ts), on the local
// machine, from a real host server in the test's process (see TestHostServer), and from a mock of
// one that's slow. What comes of a request that fails is tested beside HostClient. npm test runs
// them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { TempFolder } from '../../../../../../../../../host/src/test-helpers/tempFolder.ts';
import { TestHostClient } from '../../../../../../../lib/host-clients/host-client/testHostClient.main.ts';
import type { ConnectCommand } from '../../../../../../../lib/hostServerConnection.main.ts';
import type { MockHost } from '../../../../../../../lib/mock-host-server/interfaces/MockHost.main.ts';
import { MockClaudeAccount } from '../../../../../../../lib/mockClaudeAccount.main.ts';
import { MockHostServer } from '../../../../../../../lib/mock-host-server/mockHostServer.main.ts';
import { TestHostServer } from '../../../../../../../lib/test-host-server/testHostServer.main.ts';
import { SessionFiles } from './sessionFiles.main.ts';

// The app's client of a host that open joins it to, once it has connected.
async function connectedTo(t: TestContext, open: () => Promise<ConnectCommand>) {
  const client = new TestHostClient(open);
  t.after(() => client.close());
  await client.connected();
  return client;
}

test("a file on the local machine is read by its path from the session's folder", async (t) => {
  // Given
  const folder = TempFolder.make();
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

test("a file that hasn't come in time is taken as one that can't be read", async (t) => {
  // Given
  const host: MockHost = { account: new MockClaudeAccount() };
  const client = await connectedTo(t, async () => new MockHostServer(host));
  host.paceMs = 200;
  t.mock.timers.enable({ apis: ['setTimeout'] });

  // When
  const reading = new SessionFiles('/workspace', client).read('/workspace/notes.txt');
  t.mock.timers.tick(2500);

  // Then
  assert.deepEqual(await reading, { unavailable: 'unreadable' });
});
