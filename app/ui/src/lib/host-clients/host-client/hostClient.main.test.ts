// HostClient, against a real host server in the test's process (see TestHostServer), and against
// a mock of one from before it could do what it's asked, or that keeps what it's asked (see
// MockHostServer). What the connection under it does is tested beside HostConnection, and the
// worktrees themselves beside Worktrees, in app/host/src/worktrees/.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ProcessEventLostEvent } from '../../../../../host/src/bus-events/processEventLostEvent.ts';
import { CopyHash } from '../../../../../host/src/copy-hash/copyHash.ts';
import { FloqixFolder } from '../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { HostServerUpdater } from '../../../../../host/src/host-server/host-server-updater/hostServerUpdater.ts';
import { MockHostServerUpdater } from '../../../../../host/src/host-server/host-server-updater/mockHostServerUpdater.ts';
import { Wait } from '../../../../../host/src/test-helpers/wait.ts';
import { Worktrees } from '../../../../../host/src/worktrees/worktrees.ts';
import type { Host } from '../../bridge.ts';
import { ClaudeCommand } from '../../claude-command/claudeCommand.main.ts';
import type { ConnectCommand } from '../../hostServerConnection.main.ts';
import { JsonLines } from '../../jsonLines.main.ts';
import { MockClaudeAccount } from '../../mockClaudeAccount.main.ts';
import { MockHostServer } from '../../mock-host-server/mockHostServer.main.ts';
import { TestHostServer } from '../../test-host-server/testHostServer.main.ts';
import { TestHostClient } from './testHostClient.main.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;

// The ID of the app that asks for the copies in a project's .floqix folder.
const APP = 'this-app';

// A copy of a skill, for a host.
const DEPLOY = { name: 'deploy', files: [{ path: 'SKILL.md', data: Buffer.from('# Deploy').toString('base64'), executable: false }] };

// The app's client of host, whose host server open joins it to, closed once the test t is
// done. It's offline until it connects.
function clientOf(t: TestContext, open: () => Promise<ConnectCommand>, host?: Host) {
  const client = new TestHostClient(open, host);
  t.after(() => client.close());
  return client;
}

// A container's host server, which updates itself with updater, if it does, and the app's client
// of the container, offline until it connects.
async function container(t: TestContext, updater?: HostServerUpdater) {
  const server = await TestHostServer.start(undefined, updater);
  t.after(() => server.stop());
  return { server, client: clientOf(t, () => server.connectCommand()) };
}

// The same, once the app has connected to it.
async function connectedContainer(t: TestContext, updater?: HostServerUpdater) {
  const made = await container(t, updater);
  await made.client.connected();
  return made;
}

// A git repository with a commit in the folder of a container's host server (server), for a
// session to work in, by its path as git says it.
function repositoryIn(server: TestHostServer) {
  const repository = path.join(fs.realpathSync.native(server.folder), 'garden');
  fs.mkdirSync(repository);
  execFileSync('git', ['init', '--quiet'], { cwd: repository });
  fs.writeFileSync(path.join(repository, 'notes.txt'), 'notes\n');
  return repository;
}

// The app's client of host, once it has connected to the host server there, one from before it
// could do what a client asks.
async function outdated(t: TestContext, host?: Host) {
  const client = clientOf(t, async () => new MockHostServer({ account: new MockClaudeAccount(), old: true }), host);
  await client.connected();
  return client;
}

// The app's clients of two hosts, once it has connected to them, whose host servers are from before
// claude there loaded a project's copies: one that has never heard of them, and version 1.11.0's,
// which keeps them.
async function beforeCopies(t: TestContext) {
  const clients = [{ old: true }, { withoutCopies: true }].map((lacking) => clientOf(t, async () => new MockHostServer({ account: new MockClaudeAccount(), ...lacking })));
  await Promise.all(clients.map((client) => client.connected()));
  return clients;
}

// What the host server on host is asked to start for a claude in no project, without the name
// of its process there.
async function startAsked(t: TestContext, host: Host) {
  const server = new MockHostServer({ account: new MockClaudeAccount() });
  const lines = new JsonLines<{ method: string; params: { process?: string } }>();
  const starts: { process?: string }[] = [];
  server.stdin.on('data', (chunk: string) => {
    for (const { method, params } of lines.read(chunk)) if (method === 'start') starts.push(params);
  });
  const client = clientOf(t, async () => server, host);
  await client.connected();
  client.startClaude('authstatus', ['auth', 'status']);
  await Wait.until(() => starts.length > 0);
  const { process: _process, ...asked } = starts[0];
  return asked;
}

test('a page of many MB is read whole from its file on the host', async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);
  const file = path.join(server.folder, 'pricing.html');
  const html = `<h1>10 €</h1>\n${'<p>"é"</p>\n'.repeat(1_000_000)}`;
  fs.writeFileSync(file, html);

  // When
  const page = await client.previewPage(file);

  // Then
  // Compared here, as a failure would otherwise print both pages.
  assert.ok(page.html === html);
});

test("a page that isn't on the host is not found", async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);

  // When
  const page = await client.previewPage(path.join(server.folder, 'gone.html'));

  // Then
  assert.deepEqual(page, { unavailable: 'not-found' });
});

test('a page on a host whose host server is from before it could read one is outdated', async (t) => {
  // Given
  const client = await outdated(t);

  // When
  const page = await client.previewPage('/workspace/pricing.html');

  // Then
  assert.deepEqual(page, { unavailable: 'outdated' });
});

test("a page on a host the app can't reach is offline", async (t) => {
  // Given
  const { client } = await container(t);

  // When
  const page = await client.previewPage('/workspace/pricing.html');

  // Then
  assert.deepEqual(page, { unavailable: 'offline' });
});

test('a file is read on its host as text, by its path from the folder Claude works in', async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);
  fs.writeFileSync(path.join(server.folder, 'notes.txt'), 'Slugs ate the lettuce.\n');

  // When
  const file = await client.readTextFile('notes.txt', server.folder);

  // Then
  assert.deepEqual(file, { text: 'Slugs ate the lettuce.\n' });
});

test('a file on a host whose host server is from before it could read one is outdated', async (t) => {
  // Given
  const client = await outdated(t);

  // When
  const file = await client.readTextFile('notes.txt', '/workspace');

  // Then
  assert.deepEqual(file, { unavailable: 'outdated' });
});

test("a file on a host the app can't reach is offline", async (t) => {
  // Given
  const { client } = await container(t);

  // When
  const file = await client.readTextFile('notes.txt', '/workspace');

  // Then
  assert.deepEqual(file, { unavailable: 'offline' });
});

test("a copy of a skill is missing on a host until it's written there", async (t) => {
  // Given
  const { client } = await connectedContainer(t);
  const version = { name: 'deploy', hash: CopyHash.ofFiles(DEPLOY.files) };
  const before = await client.missingCopies([version]);

  // When
  await client.writeCopy(DEPLOY);

  // Then
  assert.deepEqual([before, await client.missingCopies([version])], [[version], []]);
});

test('whether a host keeps copies is known once the app has connected to it', async (t) => {
  // Given
  const { client } = await container(t);
  const older = clientOf(t, async () => new MockHostServer({ account: new MockClaudeAccount(), withoutCopies: true }));
  const before = client.keepsCopies();

  // When
  await Promise.all([client.connected(), older.connected()]);

  // Then
  assert.deepEqual([before, client.keepsCopies(), older.keepsCopies()], [undefined, true, false]);
});

test("what an earlier version of the app copied to a project's .floqix folder is cleared on its host", async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);
  await new FloqixFolder(server.folder, APP).write({ skills: [DEPLOY], plugins: [], mcpServers: [] });

  // When
  await client.clearFloqixFolder(server.folder, APP);

  // Then
  assert.equal(fs.existsSync(path.join(server.folder, FloqixFolder.NAME)), false);
});

test("a project's .floqix folder is made on its host, and has the copies written there", async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);
  await client.copyToFloqixFolder(server.folder, APP, { skills: [DEPLOY], plugins: [], mcpServers: [] });

  // When
  const contents = await client.floqixFolder(server.folder, APP);

  // Then
  assert.deepEqual(contents, { skills: ['deploy'], plugins: [], mcpServers: [] });
});

test("a host whose host server is from before claude loaded a project's copies has no .floqix folder, though it could keep one", async (t) => {
  // Given
  const clients = await beforeCopies(t);

  // When
  const contents = await Promise.all(clients.map((client) => client.floqixFolder('/workspace/garden', APP)));

  // Then
  assert.deepEqual(contents, [undefined, undefined]);
});

test("a .floqix folder that can't be made says why", async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);

  // When
  const making = client.floqixFolder(path.join(server.folder, 'gone'), APP);

  // Then
  await assert.rejects(making, /There's no folder at/);
});

test("copies are deleted from a project's .floqix folder on its host, by their IDs", async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);
  const mcpServers = ['notes', 'search'].map((name) => ({ name, config: { command: name } }));
  await client.copyToFloqixFolder(server.folder, APP, { skills: [], plugins: [], mcpServers });

  // When
  await client.removeFromFloqixFolder(server.folder, APP, ['mcpServers/notes']);

  // Then
  assert.deepEqual(await client.floqixFolder(server.folder, APP), { skills: [], plugins: [], mcpServers: ['search'] });
});

test("how each copy in a project's .floqix folder is comes from its host", async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);
  await client.copyToFloqixFolder(server.folder, APP, { skills: [], plugins: [], mcpServers: [{ name: 'notes', config: { command: 'notes' } }] });

  // When
  const { copies } = await client.floqixFolderCopies(server.folder, APP, ['mcpServers/notes']);

  // Then
  assert.deepEqual(copies?.map(({ id, edited }) => ({ id, edited })), [{ id: 'mcpServers/notes', edited: false }]);
});

test("a host whose host server is from before claude loaded a project's copies is outdated, though it could say how they are", async (t) => {
  // Given
  const clients = await beforeCopies(t);

  // When
  const found = await Promise.all(clients.map((client) => client.floqixFolderCopies('/workspace/garden', APP, ['mcpServers/notes'])));

  // Then
  assert.deepEqual(found, [{ unavailable: 'outdated' }, { unavailable: 'outdated' }]);
});

test("a host's events are those that its event bus has received, the newest first", async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);
  server.eventBus.publish(new ProcessEventLostEvent('chat'));
  server.eventBus.publish(new ProcessEventLostEvent('fork'));

  // When
  const list = await client.busEvents(100);

  // Then
  assert.deepEqual(list?.events.map(({ metadata }) => metadata.process), ['fork', 'chat']);
});

test('a host lists no events when the app has seen its newest already', async (t) => {
  // Given
  const { client } = await connectedContainer(t);
  const seen = (await client.busEvents(100))?.revision;

  // When
  const list = await client.busEvents(100, seen);

  // Then
  assert.equal(list, undefined);
});

test('a host whose host server is from before it stored events lists none', async (t) => {
  // Given
  const client = await outdated(t);

  // When
  const list = await client.busEvents(100);

  // Then
  assert.equal(list, undefined);
});

test("a host the app can't reach can't list its events", async (t) => {
  // Given
  const { client } = await container(t);

  // When
  const listing = client.busEvents(100);

  // Then
  await assert.rejects(listing, /^Error: build-box is offline\.$/);
});

test("a session forks on a host into a worktree of the session's repository there", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { server, client } = await connectedContainer(t);
  const repository = repositoryIn(server);

  // When
  const made = await client.makeWorktree(repository);

  // Then
  assert.deepEqual(made, { folder: path.join(repository, '.claude', 'worktrees', 'fork-1'), from: repository });
});

test("deleting a fork while its host is offline removes its worktree once the app connects to the host", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { server, client } = await container(t);
  const repository = repositoryIn(server);
  await Worktrees.make(repository);
  const fork = path.join(repository, '.claude', 'worktrees', 'fork-1');
  const removing = client.removeWorktree(fork);

  // When
  client.connect();
  await removing;

  // Then
  assert.equal(fs.existsSync(fork), false);
});

test('a container too old to make worktrees says where to update it', async (t) => {
  // Given
  const client = await outdated(t);

  // When
  const making = client.makeWorktree('/workspace');

  // Then
  await assert.rejects(making, /^Error: The container build-box is too old to fork a session\. Update it on the Hosts page\.$/);
});

test('an SSH host whose host server is too old to make worktrees says where to update it', async (t) => {
  // Given
  const client = await outdated(t, TestHostClient.SSH_HOST);

  // When
  const making = client.makeWorktree('/home/dev/garden');

  // Then
  await assert.rejects(making, /^Error: The host server on build-box is too old to fork a session\. Update it on the Hosts page\.$/);
});

test('a claude in no project works in the projects’ folder of a container, and in the home folder of an SSH host', async (t) => {
  // Given
  const hosts = [TestHostClient.CONTAINER, TestHostClient.SSH_HOST];

  // When
  const asked = await Promise.all(hosts.map((host) => startAsked(t, host)));

  // Then
  assert.deepEqual(asked, [{ args: ['auth', 'status'], cwd: '/workspace' }, { args: ['auth', 'status'] }]);
});

test('a claude in no project on the local machine is the one installed there, and works where the app was started', async (t) => {
  // Given
  const host = TestHostClient.LOCAL_MACHINE;

  // When
  const asked = await startAsked(t, host);

  // Then
  assert.deepEqual(asked, { args: ['auth', 'status'], cwd: process.cwd(), claude: ClaudeCommand.forHostServer() });
});

test('a host server that updates itself gives the version it has installed', async (t) => {
  // Given
  const { client } = await connectedContainer(t, new MockHostServerUpdater('1.7.0'));

  // When
  const result = await client.update();

  // Then
  assert.deepEqual(result, { version: '1.7.0' });
});

test("a host server that can't install its latest version says why", async (t) => {
  // Given
  const updater = new MockHostServerUpdater('1.7.0');
  updater.failure = new Error("Version 1.7.0 of the host server doesn't start here.");
  const { client } = await connectedContainer(t, updater);

  // When
  const result = await client.update();

  // Then
  assert.deepEqual(result, { error: "Version 1.7.0 of the host server doesn't start here." });
});

test('a connection that drops before the host server has updated says so', async (t) => {
  // Given
  const updater = new MockHostServerUpdater('1.7.0');
  updater.finish = new Promise(() => {});
  const { server, client } = await connectedContainer(t, updater);
  const updating = client.update();
  await Wait.until(() => updater.installs === 1);

  // When
  await server.dropConnections();
  const result = await updating;

  // Then
  assert.deepEqual(result, { error: 'The connection to build-box dropped before it had updated.' });
});

test("a host the app can't reach isn't updated, as it's offline", async (t) => {
  // Given
  const { client } = await container(t, new MockHostServerUpdater('1.7.0'));

  // When
  const result = await client.update();

  // Then
  assert.deepEqual(result, { error: 'build-box is offline.' });
});

test('claude runs as root only on an SSH host that was set up as root', () => {
  // Given
  const hosts: Host[] = [TestHostClient.CONTAINER, TestHostClient.SSH_HOST, { ...TestHostClient.SSH_HOST, linux: { user: 'root', port: 22 } }];
  const clients = hosts.map((host) => new TestHostClient(() => Promise.reject(new Error('Never opened.')), host));

  // When
  const asRoot = clients.map((client) => client.runsAsRoot());

  // Then
  assert.deepEqual(asRoot, [false, false, true]);
});
