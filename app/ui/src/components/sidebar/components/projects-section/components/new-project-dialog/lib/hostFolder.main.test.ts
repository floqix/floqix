// Tests for how New project takes the folder of a project on a Linux host
// (hostFolder.main.ts): its absolute path there, typed in, which the host server says is
// there or not. A mock host server answers, which says what's at a path as the real one does
// (see CheckFolderMockRequestHandler, and the host server's own tests of checkFolder), on
// any system the tests run on.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { Testing } from '../../../../../../../../../host/src/testing.ts';
import { HostConnection } from '../../../../../../../lib/host-clients/host-client/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../../../../../../lib/host-clients/host-client/hostProcessNames.main.ts';
import { HostServerConnection } from '../../../../../../../lib/hostServerConnection.main.ts';
import { MockAccount } from '../../../../../../../lib/mockAccount.main.ts';
import { MockHostServer } from '../../../../../../../lib/mock-host-server/mockHostServer.main.ts';
import { HostFolder } from './hostFolder.main.ts';

// The app's connection to a mock host whose host server is from before it could say what's
// at a path when old is set, once it has connected.
async function connected(t: TestContext, old = false) {
  const host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost', linux: { user: 'me', port: 2222 } };
  const connection = new HostConnection(host, async () => HostServerConnection.open(new MockHostServer({ account: new MockAccount(), old }), 'ssh-host'), new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  connection.connect();
  await Testing.waitFor(() => connection.status() === 'connected');
  return connection;
}

test('a folder that is there on the host is taken as typed, without the spaces around it', async (t) => {
  // Given
  const connection = await connected(t);

  // When
  const found = await HostFolder.check(connection, '  /home/me/code/site ', 'build-box');

  // Then
  assert.deepEqual(found, { path: '/home/me/code/site' });
});

test("a folder that isn't there on the host says so", async (t) => {
  // Given
  const connection = await connected(t);

  // When
  const found = await HostFolder.check(connection, '/home/me/code/gone', 'build-box');

  // Then
  assert.deepEqual(found, { error: "There's no folder at that path on build-box." });
});

test('a file on the host is not taken as a folder', async (t) => {
  // Given
  const connection = await connected(t);

  // When
  const found = await HostFolder.check(connection, '/home/me/code/notes.txt', 'build-box');

  // Then
  assert.deepEqual(found, { error: "That's a file, not a folder." });
});

test('a host server from before it could say takes the folder as typed', async (t) => {
  // Given
  const connection = await connected(t, true);

  // When
  const found = await HostFolder.check(connection, '/home/me/code/site', 'build-box');

  // Then
  assert.deepEqual(found, { path: '/home/me/code/site' });
});

test("a host the app can't reach, or no longer has, can't take the folder", async (t) => {
  // Given
  const connection = await connected(t);
  await connection.close();

  // When
  const found = await Promise.all([connection, undefined].map((each) => HostFolder.check(each, '/home/me/code/site', 'build-box')));

  // Then
  const offline = { error: "The app can't reach build-box to see whether the folder is there. Try again once it's online." };
  assert.deepEqual(found, [offline, offline]);
});

test('an empty folder asks for its absolute path on the host', async () => {
  // Given
  const typed = '   ';

  // When
  const found = await HostFolder.check(undefined, typed, 'build-box');

  // Then
  assert.deepEqual(found, { error: "Give the folder's absolute path on build-box." });
});

test("a path that doesn't start from / asks for the absolute path", async () => {
  // Given
  const typed = 'code/site';

  // When
  const found = await HostFolder.check(undefined, typed, 'build-box');

  // Then
  assert.deepEqual(found, { error: 'Give the absolute path to the folder, starting with /.' });
});
