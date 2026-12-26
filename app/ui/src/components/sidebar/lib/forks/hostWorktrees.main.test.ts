// HostWorktrees, against a real host server in the test's process, joined through
// host-server connect, as docker exec and ssh join one on a host (see TestHostServer), and
// against a mock of one from before it made worktrees (see MockHostServer). The tests of the
// worktrees themselves are beside Worktrees, in app/host/src/worktrees/.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Worktrees } from '../../../../../../host/src/worktrees/worktrees.ts';
import type { Host } from '../../../../lib/bridge.ts';
import { HostConnection } from '../../../../lib/host-clients/host-client/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../../../lib/host-clients/host-client/hostProcessNames.main.ts';
import { HostServerConnection } from '../../../../lib/hostServerConnection.main.ts';
import { MockAccount } from '../../../../lib/mockAccount.main.ts';
import { MockHostServer } from '../../../../lib/mock-host-server/mockHostServer.main.ts';
import { TestHostServer } from '../../../../lib/testHostServer.main.ts';
import { HostWorktrees } from './hostWorktrees.main.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;

const CONTAINER: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
const SSH_HOST: Host = { ...CONTAINER, linux: { user: 'dev', port: 2201 } };

// The app's connection to host, whose host server open connects to, closed once the test t
// is done. It's offline until it connects.
function connectionTo(t: TestContext, host: Host, open: () => Promise<HostServerConnection>) {
  const connection = new HostConnection(host, open, new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  return connection;
}

// The app's connection to a container, offline until it connects, and a git repository in
// the container for a session to work in, by its path as git says it.
async function containerWithRepository(t: TestContext) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const connection = connectionTo(t, CONTAINER, async () => HostServerConnection.open(await server.connectCommand(), 'container'));
  const repository = path.join(fs.realpathSync.native(server.folder), 'garden');
  fs.mkdirSync(repository);
  execFileSync('git', ['init', '--quiet'], { cwd: repository });
  fs.writeFileSync(path.join(repository, 'notes.txt'), 'notes\n');
  return { connection, repository };
}

// The app's connection to host, once it has connected to the host server there, one from
// before it made worktrees.
async function outdated(t: TestContext, host: Host) {
  const connection = connectionTo(t, host, () => HostServerConnection.open(new MockHostServer({ account: new MockAccount(), old: true }), 'container'));
  connection.connect();
  await connection.untilConnected();
  return connection;
}

test("a session forks on a host into a worktree of the session's repository there", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { connection, repository } = await containerWithRepository(t);
  connection.connect();
  await connection.untilConnected();

  // When
  const made = await HostWorktrees.make(connection, repository);

  // Then
  assert.deepEqual(made, { folder: path.join(repository, '.claude', 'worktrees', 'fork-1'), from: repository });
});

test("deleting a fork while its host is offline removes its worktree once the app connects to the host", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { connection, repository } = await containerWithRepository(t);
  await Worktrees.make(repository);
  const fork = path.join(repository, '.claude', 'worktrees', 'fork-1');
  const removing = HostWorktrees.remove(connection, fork);

  // When
  connection.connect();
  await removing;

  // Then
  assert.equal(fs.existsSync(fork), false);
});

test('a container too old to make worktrees says how to update it', async (t) => {
  // Given
  const connection = await outdated(t, CONTAINER);

  // When
  const making = HostWorktrees.make(connection, '/workspace');

  // Then
  await assert.rejects(making, /^Error: The container build-box is too old to fork a session\. To update it, recreate the container from the latest image\.$/);
});

test('an SSH host whose host server is too old to make worktrees says how to update it', async (t) => {
  // Given
  const connection = await outdated(t, SSH_HOST);

  // When
  const making = HostWorktrees.make(connection, '/home/dev/garden');

  // Then
  await assert.rejects(making, /^Error: The host server on build-box is too old to fork a session\. To update it, wait until Claude is done there, then add the host again from New project, at the same address, on port 2201\.$/);
});
