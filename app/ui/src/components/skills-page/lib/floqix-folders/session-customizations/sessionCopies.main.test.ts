// Tests for the copies that the claude of a session in a project loads (sessionCopies.main.ts), on the
// local machine, and on a host, whose host server is a mock (see MockHostServer).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { TempFolder } from '../../../../../../../host/src/test-helpers/tempFolder.ts';
import type { Plugin } from '../../../../../lib/bridge.ts';
import type { HostClient } from '../../../../../lib/host-clients/host-client/hostClient.main.ts';
import { TestHostClient } from '../../../../../lib/host-clients/host-client/testHostClient.main.ts';
import { MockAccount } from '../../../../../lib/mock-hosts/mock-host-server/mockAccount.main.ts';
import { MockHostServer } from '../../../../../lib/mock-hosts/mock-host-server/mockHostServer.main.ts';
import { ProjectSwitches } from '../../../../../lib/projectSwitches.ts';
import { SkillFolders } from '../../../../../lib/skill-folders/skillFolders.main.ts';
import { MockClaudeMcpServers } from '../../claude-mcp-servers/mockClaudeMcpServers.main.ts';
import { MockClaudePlugins } from '../../claude-plugins/mockClaudePlugins.main.ts';
import { AddedCustomizations } from '../addedCustomizations.main.ts';
import { SkillCustomization } from '../customization/skillCustomization.main.ts';
import { ListedPlugins } from '../listedPlugins.main.ts';
import { ProjectFloqixFolder } from '../projectFloqixFolder.main.ts';
import { SessionCopies } from './sessionCopies.main.ts';

// How long claude waits for its copies at most, and a project's folder on a host.
const LOAD_MS = 10_000;
const ON_HOST = '/workspace/garden';

// A folder of the test's own called name, with a SKILL.md in it.
function folderCalled(name: string) {
  const folder = path.join(TempFolder.make(), name);
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'SKILL.md'), '');
  return folder;
}

// A plugin that you've installed in Claude Code, enabled or not.
function plugin(id: string, enabled = true): Plugin {
  const contents = { skills: [], commands: [], agents: [], mcpServers: [], hooks: false };
  return { id, name: id, description: '', marketplace: 'acme', builtIn: false, enabled, scope: 'user', place: 'acme', locked: false, folder: folderCalled(id), contents };
}

// The project in folder, on the local machine or on the host that client is the app's client of, with
// what has its ID in off turned off.
function projectIn(folder: string, client?: HostClient, off: string[] = []) {
  return { id: 1, folder: new ProjectFloqixFolder(folder, 'this-app', client), switches: new ProjectSwitches(off) };
}

// What you've added: the skills in skillFolders, the plugins in plugins, and the MCP servers of the mock
// (see MockClaudeMcpServers).
function added(skillFolders: string[], plugins = new ListedPlugins(new MockClaudePlugins())) {
  const skills = () => Promise.all(skillFolders.map((folder) => SkillFolders.readSkill(folder)));
  return new AddedCustomizations(skills, plugins, new MockClaudeMcpServers());
}

// The plugins in Claude Code, where you have those that installed gives each time it's asked.
function listedPlugins(t: TestContext, installed: () => Promise<Plugin[]>) {
  const claude = new MockClaudePlugins();
  t.mock.method(claude, 'check', async () => ({ plugins: await installed() }));
  return new ListedPlugins(claude);
}

// The plugins in a Claude Code that never says which it has.
function unlistedPlugins(t: TestContext) {
  return listedPlugins(t, () => new Promise(() => {}));
}

// The plugins in a Claude Code that says that it can't list them.
function unlistablePlugins(t: TestContext) {
  const claude = new MockClaudePlugins();
  t.mock.method(claude, 'check', async () => ({ problem: "Claude Code couldn't start: spawn EBUSY" }));
  return new ListedPlugins(claude);
}

// The app's client of a host, whose host server is a mock, once it's connected.
async function connected(t: TestContext) {
  const client = new TestHostClient(async () => new MockHostServer({ account: new MockAccount() }));
  t.after(() => client.close());
  await client.connected();
  return client;
}

test("a claude on the local machine loads the skills that are on in its project, whatever another's there has, once they're copied", async () => {
  // Given
  const project = TempFolder.make();
  const copies = new SessionCopies(projectIn(project, undefined, ['skills/review']), added([folderCalled('deploy'), folderCalled('review')]));

  // When
  const toLoad = await copies.load();

  // Then
  const expected = { toLoad: { folder: project, app: 'this-app', projectId: 1, skills: ['deploy'], plugins: [], mcpServers: [] }, copied: ['deploy', 'review'] };
  assert.deepEqual({ toLoad, copied: fs.readdirSync(path.join(project, '.floqix', 'skills')) }, expected);
});

test("a claude on the local machine doesn't wait for Claude Code to list your plugins, as it has them there itself", async (t) => {
  // Given
  const customizations = added([folderCalled('deploy')], unlistedPlugins(t));

  // When
  const toLoad = await new SessionCopies(projectIn(TempFolder.make()), customizations).load();

  // Then
  assert.deepEqual(toLoad.skills, ['deploy']);
});

test("a claude on a host loads the plugins and MCP servers that are on too, but not a plugin that's disabled", async (t) => {
  // Given
  const plugins = listedPlugins(t, async () => [plugin('review@acme'), plugin('lint@acme', false)]);
  const project = projectIn(ON_HOST, await connected(t), ['mcpServers/sentry']);

  // When
  const toLoad = await new SessionCopies(project, added([folderCalled('deploy')], plugins)).load();

  // Then
  assert.deepEqual(toLoad, { folder: ON_HOST, app: 'this-app', projectId: 1, skills: ['deploy'], plugins: ['review@acme'], mcpServers: ['github', 'notes-db'] });
});

test("a claude loads nothing from a folder that Floqix can't use, such as one that came with the project's repository", async (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  const project = TempFolder.make();
  fs.mkdirSync(path.join(project, '.floqix'));
  fs.symlinkSync(TempFolder.make(), path.join(project, '.floqix', 'skills'), 'junction');

  // When
  const toLoad = await new SessionCopies(projectIn(project), added([folderCalled('deploy')])).load();

  // Then
  assert.deepEqual(toLoad.skills, []);
});

test("a claude loads nothing while it isn't known whether Floqix can use the folder, as before the app has reached the host", async () => {
  // Given
  const client = new TestHostClient(() => Promise.reject(new Error('No route to host')));

  // When
  const toLoad = await new SessionCopies(projectIn(ON_HOST, client), added([folderCalled('deploy')])).load();

  // Then
  assert.deepEqual(toLoad.skills, []);
});

test('a claude that has waited long enough loads what Floqix knows of, as when Claude Code is slow to list your plugins', async (t) => {
  // Given
  const customizations = added([folderCalled('deploy')], unlistedPlugins(t));
  const project = projectIn(ON_HOST, await connected(t));
  await project.folder.fill(await customizations.read());
  t.mock.timers.enable({ apis: ['setTimeout'] });

  // When
  const loading = new SessionCopies(project, customizations).load();
  t.mock.timers.tick(LOAD_MS);
  const { skills, mcpServers } = await loading;

  // Then
  assert.deepEqual({ skills, mcpServers }, { skills: ['deploy'], mcpServers: ['github', 'sentry', 'notes-db'] });
});

test("a claude on a host has the rest when Claude Code can't say which plugins you have", async (t) => {
  // Given
  const project = projectIn(ON_HOST, await connected(t));

  // When
  const { skills, mcpServers } = await new SessionCopies(project, added([folderCalled('deploy')], unlistablePlugins(t))).load();

  // Then
  assert.deepEqual({ skills, mcpServers }, { skills: ['deploy'], mcpServers: ['github', 'sentry', 'notes-db'] });
});

test("a claude starts without copies when what you've added can't be read", async (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  const unreadable = new AddedCustomizations(() => Promise.reject(new Error('EIO')), new ListedPlugins(new MockClaudePlugins()), new MockClaudeMcpServers());

  // When
  const { skills } = await new SessionCopies(projectIn(TempFolder.make()), unreadable).load();

  // Then
  assert.deepEqual(skills, []);
});

test('a claude that still waits for its copies has the same as one that starts now would', () => {
  // Given
  const copies = new SessionCopies(projectIn(TempFolder.make()), added([]));

  // When
  const same = copies.isSameAs(copies.loaded());

  // Then
  assert.equal(same, true);
});

test('a claude has the same while the same copies are there, as they were', async (t) => {
  // Given
  const project = projectIn(ON_HOST, await connected(t));
  const customizations = added([folderCalled('deploy')], listedPlugins(t, async () => [plugin('review@acme')]));
  const before = new SessionCopies(project, customizations);
  await before.load();
  await new SessionCopies(project, customizations).load();

  // When
  const same = new SessionCopies(project, customizations).isSameAs(before.loaded());

  // Then
  assert.equal(same, true);
});

test("a claude doesn't have the same once a copy that it loaded has been resynced, but still once another has been", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const [deploy, review] = [folderCalled('deploy'), folderCalled('review')];
  const project = projectIn(ON_HOST, await connected(t), ['skills/review']);
  const copies = new SessionCopies(project, added([deploy, review]));
  await copies.load();
  t.mock.timers.tick(1000);

  // When
  const same = [];
  for (const folder of [review, deploy]) {
    await project.folder.resync(new SkillCustomization(folder));
    same.push(copies.isSameAs(copies.loaded()));
  }

  // Then
  assert.deepEqual(same, [true, false]);
});

test("a claude doesn't have the same once a copy that it loaded has been resynced, though Claude Code can't say which plugins you have", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const deploy = folderCalled('deploy');
  const project = projectIn(ON_HOST, await connected(t));
  const copies = new SessionCopies(project, added([deploy], unlistablePlugins(t)));
  await copies.load();
  t.mock.timers.tick(1000);

  // When
  await project.folder.resync(new SkillCustomization(deploy));

  // Then
  assert.equal(copies.isSameAs(copies.loaded()), false);
});

test("a claude doesn't have the same once you've installed a plugin that's on in its project, or uninstalled one", async (t) => {
  // Given
  const [review, lint] = [plugin('review@acme'), plugin('lint@acme')];
  let installed = [review];
  const plugins = listedPlugins(t, async () => installed);
  const customizations = added([], plugins);
  const copies = new SessionCopies(projectIn(ON_HOST, await connected(t)), customizations);
  await copies.load();

  // When
  const same = [];
  for (const now of [[review, lint], []]) {
    installed = now;
    await plugins.askAgain();
    await customizations.read();
    same.push(copies.isSameAs(copies.loaded()));
  }

  // Then
  assert.deepEqual(same, [false, false]);
});

test('a claude left at work on a host as the app quit, with a plugin you no longer have, has the same until Claude Code has listed your plugins', async (t) => {
  // Given
  const customizations = added([folderCalled('deploy')]);
  const project = projectIn(ON_HOST, await connected(t));
  await project.folder.fill(await customizations.read());
  const copies = new SessionCopies(project, customizations);
  const loaded = { ids: ['skills/deploy', 'plugins/gone@acme', 'mcpServers/github', 'mcpServers/sentry', 'mcpServers/notes-db'], at: Date.now() };

  // When
  const before = copies.isSameAs(loaded);
  await customizations.readWithPlugins();
  const after = copies.isSameAs(loaded);

  // Then
  assert.deepEqual([before, after], [true, false]);
});

test("a claude left at work on a host as the app quit has the same until the app has read what you've added", async (t) => {
  // Given
  const project = projectIn(ON_HOST, await connected(t));
  await project.folder.fill([]);

  // When
  const same = new SessionCopies(project, added([folderCalled('deploy')])).isSameAs({ ids: ['skills/gone'], at: 1000 });

  // Then
  assert.equal(same, true);
});

test("a claude left at work on a host as the app quit has the same while the app can't reach the host", async () => {
  // Given
  const customizations = added([folderCalled('deploy')]);
  await customizations.readWithPlugins();
  const client = new TestHostClient(() => Promise.reject(new Error('No route to host')));

  // When
  const same = new SessionCopies(projectIn(ON_HOST, client), customizations).isSameAs({ ids: ['skills/gone'], at: 1000 });

  // Then
  assert.equal(same, true);
});
