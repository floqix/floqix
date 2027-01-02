// Tests for what the claude of a session loads from copies on its host (sessionCopies.main.ts), where the
// host server is a mock that has every copy that it's asked about, unless a test says otherwise (see
// MockHostServer). Sending the copies is tested beside HostCopies.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { CopyHash } from '../../../../../../host/src/copy-hash/copyHash.ts';
import { FolderFiles } from '../../../../../../host/src/folder-files/folderFiles.ts';
import type { CopyVersion } from '../../../../../../host/src/protocol/interfaces/CopyVersion.ts';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import type { Plugin } from '../../../bridge.ts';
import type { HostClient } from '../../../host-clients/host-client/hostClient.main.ts';
import { TestHostClient } from '../../../host-clients/host-client/testHostClient.main.ts';
import { MockHostServer } from '../../../mock-host-server/mockHostServer.main.ts';
import { MockClaudeAccount } from '../../../mockClaudeAccount.main.ts';
import { SkillFolders } from '../../../skill-folders/skillFolders.main.ts';
import { MockClaudeMcpServers } from '../../claude-mcp-servers/mockClaudeMcpServers.main.ts';
import { MockClaudePlugins } from '../../claude-plugins/mockClaudePlugins.main.ts';
import { AddedCustomizations } from '../added-customizations/addedCustomizations.main.ts';
import { HostCopies } from '../host-copies/hostCopies.main.ts';
import { SessionCopies } from './sessionCopies.main.ts';

// How long claude waits for its copies at most, and the folder of the project it works in.
const LOAD_MS = 10_000;
const PROJECT = '/workspace/garden';

// A project where everything is on.
const ALL = allBut();

// What says what's on in a project where all is but what has its ID in off.
function allBut(...off: string[]) {
  return (id: string) => !off.includes(id);
}

// A folder of the test's own called name, with a SKILL.md in it.
function folderCalled(name: string) {
  const folder = path.join(TempFolder.make(), name);
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'SKILL.md'), '');
  return folder;
}

// Changes the skill in folder.
function change(folder: string) {
  fs.writeFileSync(path.join(folder, 'SKILL.md'), 'Changed.');
}

// The version that's in folder of the skill or the plugin whose copy is called name.
async function versionIn(folder: string, name = path.basename(folder)): Promise<CopyVersion> {
  return { name, hash: CopyHash.ofFiles(await FolderFiles.read(folder)) };
}

// A plugin that you've installed in Claude Code, in folder, enabled or not.
function plugin(id: string, folder = folderCalled(id), enabled = true): Plugin {
  const contents = { skills: [], commands: [], agents: [], mcpServers: [], hooks: false };
  return { id, name: id, description: '', marketplace: 'acme', builtIn: false, enabled, scope: 'user', place: 'acme', locked: false, folder, contents };
}

// A Claude Code whose plugins are those that installed gives each time it's asked.
function claudePlugins(t: TestContext, installed: () => Promise<Plugin[]>) {
  const claude = new MockClaudePlugins();
  t.mock.method(claude, 'check', async () => ({ plugins: await installed() }));
  return claude;
}

// A Claude Code that never says which plugins it has.
function slowClaude(t: TestContext) {
  return claudePlugins(t, () => new Promise(() => {}));
}

// What you've added: the skills in skillFolders, the plugins that claude has, and the MCP servers of the
// mock: github, sentry and notes-db.
function added(skillFolders: string[], claude = new MockClaudePlugins()) {
  const skills = () => Promise.all(skillFolders.map((folder) => SkillFolders.readSkill(folder)));
  return new AddedCustomizations(skills, claude, new MockClaudeMcpServers());
}

// The app's client of a host whose host server is a mock, or one from before hosts kept copies (old),
// once it's connected.
async function connected(t: TestContext, old = false) {
  const client = new TestHostClient(async () => new MockHostServer({ account: new MockClaudeAccount(), withoutCopies: old }));
  t.after(() => client.close());
  await client.connected();
  return client;
}

// What claudes in PROJECT load, each time another, of what you've added (customizations) on the host that
// client is the app's client of.
function claudesOn(client: HostClient, customizations: AddedCustomizations) {
  const hostCopies = new HostCopies(client);
  return () => new SessionCopies(PROJECT, customizations, () => hostCopies);
}

test("a claude loads the skills, plugins and MCP servers that are on in its project, but not a plugin that's disabled in Claude Code", async (t) => {
  // Given
  const [deploy, review] = [folderCalled('deploy'), folderCalled('review')];
  const claude = claudePlugins(t, async () => [plugin('review@acme', review), plugin('lint@acme', folderCalled('lint'), false)]);
  const copies = claudesOn(await connected(t), added([deploy, folderCalled('pdf')], claude))();

  // When
  const toLoad = await copies.load(allBut('skills/pdf', 'mcpServers/sentry'));

  // Then
  const expected = { folder: PROJECT, skills: [await versionIn(deploy)], plugins: [await versionIn(review, 'review@acme')], mcpServers: ['github', 'notes-db'] };
  assert.deepEqual({ ...toLoad, mcpServers: toLoad.mcpServers.map(({ name }) => name) }, expected);
});

test('a claude loads nothing on a host whose host server is from before it kept copies', async (t) => {
  // Given
  const copies = claudesOn(await connected(t, true), added([folderCalled('deploy')]))();

  // When
  const toLoad = await copies.load(ALL);

  // Then
  assert.deepEqual(toLoad, { folder: PROJECT, skills: [], plugins: [], mcpServers: [] });
});

test("a claude that has waited long enough loads what's there, as when Claude Code is slow to list your plugins", async (t) => {
  // Given
  const deploy = folderCalled('deploy');
  const claudes = claudesOn(await connected(t), added([deploy], slowClaude(t)));
  await claudes().loadSkills([deploy]);
  t.mock.timers.enable({ apis: ['setTimeout'] });

  // When
  const loading = claudes().load(ALL);
  t.mock.timers.tick(LOAD_MS);
  const { skills, mcpServers } = await loading;

  // Then
  assert.deepEqual([...skills, ...mcpServers].map(({ name }) => name), ['deploy', 'github', 'sentry', 'notes-db']);
});

test("a claude that has waited long enough goes without a copy that's still being sent", async (t) => {
  // Given
  const client = await connected(t);
  const [deploy, pdf] = [folderCalled('deploy'), folderCalled('pdf')];
  const sending = Promise.withResolvers<void>();
  t.mock.method(client, 'missingCopies', async (copies: CopyVersion[]) => copies.filter(({ name }) => name === 'pdf'));
  t.mock.method(client, 'writeCopy', () => {
    sending.resolve();
    return new Promise(() => {});
  });
  t.mock.timers.enable({ apis: ['setTimeout'] });

  // When
  const loading = claudesOn(client, added([deploy, pdf]))().load(ALL);
  await sending.promise;
  t.mock.timers.tick(LOAD_MS);
  const { skills } = await loading;

  // Then
  assert.deepEqual(skills, [await versionIn(deploy)]);
});

test("a claude has the rest when Claude Code can't say which plugins you have", async (t) => {
  // Given
  const claude = new MockClaudePlugins();
  t.mock.method(claude, 'check', async () => ({ problem: "Claude Code couldn't start: spawn EBUSY" }));

  // When
  const { skills, mcpServers } = await claudesOn(await connected(t), added([folderCalled('deploy')], claude))().load(ALL);

  // Then
  assert.deepEqual([...skills, ...mcpServers].map(({ name }) => name), ['deploy', 'github', 'sentry', 'notes-db']);
});

test("a claude starts with nothing of yours when what you've added can't be read", async (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  const unreadable = new AddedCustomizations(() => Promise.reject(new Error('EIO')), new MockClaudePlugins(), new MockClaudeMcpServers());

  // When
  const toLoad = await claudesOn(await connected(t), unreadable)().load(ALL);

  // Then
  assert.deepEqual(toLoad, { folder: PROJECT, skills: [], plugins: [], mcpServers: [] });
});

test('a claude that needs only some of your skills from copies loads those, without waiting for your plugins', async (t) => {
  // Given
  const [deploy, pdf] = [folderCalled('deploy'), folderCalled('pdf')];
  const copies = claudesOn(await connected(t), added([deploy, pdf], slowClaude(t)))();

  // When
  const toLoad = await copies.loadSkills([pdf]);

  // Then
  assert.deepEqual(toLoad, { folder: PROJECT, skills: [await versionIn(pdf)], plugins: [], mcpServers: [] });
});

test('a claude that needs no copies has nothing looked up for it', async (t) => {
  // Given
  const hostCopies = t.mock.fn(() => assert.fail());

  // When
  await new SessionCopies(PROJECT, added([folderCalled('deploy')]), hostCopies).loadSkills([]);

  // Then
  assert.equal(hostCopies.mock.callCount(), 0);
});

test('a claude that still waits for its copies has the same as one that starts now would', async (t) => {
  // Given
  const customizations = added([folderCalled('deploy')]);
  await customizations.readWithPlugins();
  const waiting = claudesOn(await connected(t), customizations)();

  // When
  const same = waiting.isSameAs(ALL, waiting.versions());

  // Then
  assert.equal(same, true);
});

test('a claude has the same while nothing that it was given has changed', async (t) => {
  // Given
  const customizations = added([folderCalled('deploy')], claudePlugins(t, async () => [plugin('review@acme')]));
  const claudes = claudesOn(await connected(t), customizations);
  const before = claudes();
  await before.load(ALL);
  await customizations.read();

  // When
  const same = claudes().isSameAs(ALL, before.versions());

  // Then
  assert.equal(same, true);
});

test("a claude doesn't have the same once you've changed a skill that it was given, but still once you've changed one that's off", async (t) => {
  // Given
  const [deploy, review] = [folderCalled('deploy'), folderCalled('review')];
  const customizations = added([deploy, review]);
  const isOn = allBut('skills/review');
  const copies = claudesOn(await connected(t), customizations)();
  await copies.load(isOn);

  // When
  const same = [];
  for (const folder of [review, deploy]) {
    change(folder);
    await customizations.read();
    same.push(copies.isSameAs(isOn, copies.versions()));
  }

  // Then
  assert.deepEqual(same, [true, false]);
});

test("a claude has the same when you've changed a skill that it was given, but the host can't be given the change", async (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  const client = await connected(t);
  const deploy = folderCalled('deploy');
  const claudes = claudesOn(client, added([deploy]));
  const before = claudes();
  await before.load(ALL);
  change(deploy);
  t.mock.method(client, 'missingCopies', async (copies: CopyVersion[]) => copies);
  t.mock.method(client, 'writeCopy', () => Promise.reject(new Error('ENOSPC: no space left on device')));

  // When
  await claudes().load(ALL);

  // Then
  assert.equal(claudes().isSameAs(ALL, before.versions()), true);
});

test("a claude has the same while a skill that it was given can't be copied any more", async (t) => {
  // Given
  const deploy = folderCalled('deploy');
  const customizations = added([deploy]);
  const copies = claudesOn(await connected(t), customizations)();
  await copies.load(ALL);

  // When
  fs.symlinkSync(TempFolder.make(), path.join(deploy, 'data'), 'junction');
  await customizations.read();

  // Then
  assert.equal(copies.isSameAs(ALL, copies.versions()), true);
});

test("a claude doesn't have the same once you've installed a plugin that's on in its project, or uninstalled one", async (t) => {
  // Given
  const [review, lint] = [plugin('review@acme'), plugin('lint@acme')];
  let installed = [review];
  const customizations = added([], claudePlugins(t, async () => installed));
  const copies = claudesOn(await connected(t), customizations)();
  await copies.load(ALL);

  // When
  const same = [];
  for (const now of [[review, lint], []]) {
    installed = now;
    await customizations.askForPlugins();
    await customizations.read();
    same.push(copies.isSameAs(ALL, copies.versions()));
  }

  // Then
  assert.deepEqual(same, [false, false]);
});

test('a claude left at work as the app quit, with a plugin you no longer have, has the same until Claude Code has listed your plugins', async (t) => {
  // Given
  const deploy = folderCalled('deploy');
  const customizations = added([deploy]);
  const claudes = claudesOn(await connected(t), customizations);
  const left = claudes();
  await left.loadSkills([deploy]);
  const versions = { ...left.versions(), 'plugins/gone@acme': 'from before' };
  const isOn = allBut('mcpServers/github', 'mcpServers/sentry', 'mcpServers/notes-db');

  // When
  const before = claudes().isSameAs(isOn, versions);
  await customizations.readWithPlugins();
  const after = claudes().isSameAs(isOn, versions);

  // Then
  assert.deepEqual([before, after], [true, false]);
});

test("a claude left at work as the app quit has the same until the app has read what you've added", async (t) => {
  // Given
  const copies = claudesOn(await connected(t), added([folderCalled('deploy')]))();

  // When
  const same = copies.isSameAs(ALL, { 'skills/gone': 'from before' });

  // Then
  assert.equal(same, true);
});

test("a claude left at work as the app quit has the same until the app has reached its host", async () => {
  // Given
  const customizations = added([folderCalled('deploy')]);
  await customizations.readWithPlugins();
  const unreached = new TestHostClient(() => Promise.reject(new Error('No route to host')));

  // When
  const same = claudesOn(unreached, customizations)().isSameAs(ALL, { 'skills/gone': 'from before' });

  // Then
  assert.equal(same, true);
});
