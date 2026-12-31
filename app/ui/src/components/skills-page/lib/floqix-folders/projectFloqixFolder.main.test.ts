// Tests for the .floqix folder of a project (projectFloqixFolder.main.ts), on the local machine
// and on a host, whose host server runs in the test's process (see TestHostServer), or is a mock
// of one (see MockHostServer), such as one from before it could make such a folder. How the folder
// itself is written is tested beside FloqixFolder, in app/host/src/floqix-folder/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Testing } from '../../../../../../host/src/testing.ts';
import type { ConnectCommand } from '../../../../lib/hostServerConnection.main.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { TestHostClient } from '../../../../lib/host-clients/host-client/testHostClient.main.ts';
import { MockAccount } from '../../../../lib/mockAccount.main.ts';
import { MockHostServer } from '../../../../lib/mock-host-server/mockHostServer.main.ts';
import { ProjectSwitches } from '../../../../lib/projectSwitches.ts';
import { TestHostServer } from '../../../../lib/testHostServer.main.ts';
import { McpServerCustomization } from './customization/mcpServerCustomization.main.ts';
import { PluginCustomization } from './customization/pluginCustomization.main.ts';
import { SkillCustomization } from './customization/skillCustomization.main.ts';
import { ProjectFloqixFolder } from './projectFloqixFolder.main.ts';

// For a claude that waits for its copies as long as it takes.
const NEVER = new Promise<void>(() => {});

// The app that the tests are, and the project, by their IDs.
const APP = 'this-app';
const PROJECT_ID = 1;

// The .floqix folder of the project in the folder project, on the local machine, or on the host that
// client is the app's client of.
function folderOf(project: string, client?: HostClient) {
  return new ProjectFloqixFolder(project, APP, client);
}

// The project that a claude starts in, whose .floqix folder is folder, with what has its ID in off
// turned off.
function projectIn(folder: ProjectFloqixFolder, off: string[] = []) {
  return { id: PROJECT_ID, folder, switches: new ProjectSwitches(off) };
}

// A skill called name, whose SKILL.md says text, in a folder of the test's own.
function skillFolder(name: string, text = '') {
  const folder = path.join(Testing.tempFolder(), name);
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'SKILL.md'), text);
  return folder;
}

// What the file at its path (at) in the .floqix folder of project holds.
function read(project: string, ...at: string[]) {
  return fs.readFileSync(path.join(project, '.floqix', ...at), 'utf8');
}

// The app's client of a host, whose host server open joins it to, offline until it connects.
function clientOf(t: TestContext, open: () => Promise<ConnectCommand>) {
  const client = new TestHostClient(open);
  t.after(() => client.close());
  return client;
}

// Has the time stand still at now, for what the app says of when a copy was synced.
function stopTimeAt(t: TestContext, now: number) {
  t.mock.timers.enable({ apis: ['Date'], now });
}

// Has nothing be written where the .floqix folder of project keeps its skills, as Floqix writes
// nothing through a link, which a repository from elsewhere can have there.
function linkSkills(project: string) {
  fs.mkdirSync(path.join(project, '.floqix'));
  fs.symlinkSync(Testing.tempFolder(), path.join(project, '.floqix', 'skills'), 'junction');
}

// What the app logs as errors in the test, which are then not printed.
function errorsOf(t: TestContext) {
  const { mock } = t.mock.method(console, 'error', () => {});
  return () => mock.calls.map((call) => String(call.arguments[0]));
}

test('a project on the local machine gets a copy of each skill, plugin and MCP server', async () => {
  // Given
  const project = Testing.tempFolder();
  const customizations = [
    new SkillCustomization(skillFolder('deploy', '# Deploy')),
    new PluginCustomization('review@acme', skillFolder('review', '# Review')),
    new McpServerCustomization({ name: 'notes', config: { command: 'notes' } }),
  ];

  // When
  await folderOf(project).fill(customizations);

  // Then
  const copies = [read(project, 'skills', 'deploy', 'SKILL.md'), read(project, 'plugins', 'review@acme', 'SKILL.md'), JSON.parse(read(project, '.mcp.json'))];
  assert.deepEqual(copies, ['# Deploy', '# Review', { mcpServers: { notes: { command: 'notes' } } }]);
});

test('a project gets its folder with nothing to copy too', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  await folderOf(project).fill([]);

  // Then
  assert.match(read(project, 'CLAUDE.md'), /DO NOT modify this directory/);
});

test('a skill that changes after it was copied is not copied again', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  const skill = skillFolder('deploy', 'Before');
  await folder.fill([new SkillCustomization(skill)]);
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'After');

  // When
  await folder.fill([new SkillCustomization(skill)]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'Before');
});

test('a skill added anew replaces the copy by its name', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  await folder.fill([new SkillCustomization(skillFolder('deploy', 'Before'))]);

  // When
  await folder.copy([new SkillCustomization(skillFolder('deploy', 'After'))]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'After');
});

test('copies asked for at once are written one after another, so none is lost', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  const names = ['github', 'notes', 'sentry'];

  // When
  await Promise.all(names.map((name) => folder.copy([new McpServerCustomization({ name, config: { command: name } })])));

  // Then
  assert.deepEqual(Object.keys(JSON.parse(read(project, '.mcp.json')).mcpServers), names);
});

test("copies that another app wrote, as in a project from someone else's machine, are replaced by yours", async () => {
  // Given
  const project = Testing.tempFolder();
  await new ProjectFloqixFolder(project, 'another-app').fill([new SkillCustomization(skillFolder('deploy', 'Theirs'))]);

  // When
  await folderOf(project).fill([new SkillCustomization(skillFolder('deploy', 'Yours'))]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'Yours');
});

test("a folder that has copies from before is refilled with yours as they are now, without what's off", async () => {
  // Given
  const project = Testing.tempFolder();
  await folderOf(project).fill([new SkillCustomization(skillFolder('deploy', 'Before')), new SkillCustomization(skillFolder('review'))]);
  const folder = folderOf(project);
  folder.switchTo(new ProjectSwitches(['skills/review']));

  // When
  await folder.refill([new SkillCustomization(skillFolder('deploy', 'After')), new SkillCustomization(skillFolder('review'))]);

  // Then
  const skills = fs.readdirSync(path.join(project, '.floqix', 'skills')).map((name) => [name, read(project, 'skills', name, 'SKILL.md')]);
  assert.deepEqual(skills, [['deploy', 'After']]);
});

test("what's off in a project isn't copied there, whether it was added before or after", async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  folder.switchTo(new ProjectSwitches(['skills/deploy', 'skills/pdf']));

  // When
  await folder.fill([new SkillCustomization(skillFolder('deploy')), new SkillCustomization(skillFolder('review'))]);
  await folder.copy([new SkillCustomization(skillFolder('pdf'))]);

  // Then
  assert.deepEqual(fs.readdirSync(path.join(project, '.floqix', 'skills')), ['review']);
});

test('turning one off deletes its copy, and leaves the others', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  const skills = ['deploy', 'review'].map((name) => new SkillCustomization(skillFolder(name)));
  await folder.fill(skills);

  // When
  folder.switchTo(new ProjectSwitches(['skills/deploy']));
  await folder.fill(skills);

  // Then
  assert.deepEqual(fs.readdirSync(path.join(project, '.floqix', 'skills')), ['review']);
});

test('turning one on again copies yours as it is now', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  const skill = skillFolder('deploy', 'Before');
  await folder.fill([new SkillCustomization(skill)]);
  folder.switchTo(new ProjectSwitches(['skills/deploy']));
  await folder.fill([new SkillCustomization(skill)]);
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'After');

  // When
  folder.switchTo(new ProjectSwitches());
  await folder.fill([new SkillCustomization(skill)]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'After');
});

test("the copy of something that's off is deleted once you no longer have it too", async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  await folder.fill([new McpServerCustomization({ name: 'notes', config: { command: 'notes' } })]);

  // When
  folder.switchTo(new ProjectSwitches(['mcpServers/notes']));
  await folder.fill([]);

  // Then
  assert.deepEqual(JSON.parse(read(project, '.mcp.json')), { mcpServers: {} });
});

test('a folder says whether what it should have changes', () => {
  // Given
  const folder = folderOf(Testing.tempFolder());

  // When
  const changed = [[], ['skills/deploy'], ['skills/deploy'], []].map((off) => folder.switchTo(new ProjectSwitches(off)));

  // Then
  assert.deepEqual(changed, [false, true, false, true]);
});

test('a claude on the local machine loads the skills that are on, once they are there', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  const customizations = [
    ...['deploy', 'review'].map((name) => new SkillCustomization(skillFolder(name))),
    new PluginCustomization('review@acme', skillFolder('review')),
    new McpServerCustomization({ name: 'notes', config: { command: 'notes' } }),
  ];

  // When
  const toLoad = await folder.toLoad(customizations, projectIn(folder, ['skills/review']), NEVER);

  // Then
  const expected = { toLoad: { folder: project, app: APP, projectId: PROJECT_ID, skills: ['deploy'], plugins: [], mcpServers: [] }, copied: ['deploy', 'review'] };
  assert.deepEqual({ toLoad, copied: fs.readdirSync(path.join(project, '.floqix', 'skills')) }, expected);
});

test("a claude on a host loads the plugins and MCP servers that are on too, but not a plugin that's disabled", async (t) => {
  // Given
  const client = clientOf(t, async () => new MockHostServer({ account: new MockAccount() }));
  await client.connected();
  const customizations = [
    new SkillCustomization(skillFolder('deploy')),
    new PluginCustomization('review@acme', skillFolder('review')),
    new PluginCustomization('lint@acme', skillFolder('lint'), false),
    new McpServerCustomization({ name: 'notes', config: { command: 'notes' } }),
  ];

  const folder = folderOf('/workspace/garden', client);

  // When
  const toLoad = await folder.toLoad(customizations, projectIn(folder), NEVER);

  // Then
  assert.deepEqual(toLoad, { folder: '/workspace/garden', app: APP, projectId: PROJECT_ID, skills: ['deploy'], plugins: ['review@acme'], mcpServers: ['notes'] });
});

test("a claude loads nothing from a folder that Floqix can't use, such as one that came with the project's repository", async (t) => {
  // Given
  errorsOf(t);
  const project = Testing.tempFolder();
  linkSkills(project);
  const folder = folderOf(project);

  // When
  const toLoad = await folder.toLoad([new SkillCustomization(skillFolder('deploy'))], projectIn(folder), NEVER);

  // Then
  assert.deepEqual(toLoad.skills, []);
});

test("a claude that has waited long enough loads what's there by then", async () => {
  // Given
  const late = Promise.withResolvers<void>();
  const slow = new SkillCustomization(skillFolder('slow'));
  slow.copies = () => {
    late.resolve();
    return new Promise(() => {});
  };
  const folder = folderOf(Testing.tempFolder());

  // When
  const toLoad = await folder.toLoad([slow], projectIn(folder), late.promise);

  // Then
  assert.deepEqual(toLoad.skills, ['slow']);
});

test("a claude that has waited long enough loads nothing while it isn't known whether Floqix can use the folder", async () => {
  // Given
  const late = Promise.resolve();
  const folder = folderOf(Testing.tempFolder());

  // When
  const toLoad = await folder.toLoad([new SkillCustomization(skillFolder('deploy'))], projectIn(folder), late);

  // Then
  assert.deepEqual(toLoad.skills, []);
});

test("a skill that can't be copied is logged, and the rest are copied", async (t) => {
  // Given
  const project = Testing.tempFolder();
  const errors = errorsOf(t);
  const big = skillFolder('big');
  fs.writeFileSync(path.join(big, 'model.bin'), Buffer.alloc(20 * 1024 * 1024 + 1));

  // When
  await folderOf(project).fill([new SkillCustomization(big), new SkillCustomization(skillFolder('deploy'))]);

  // Then
  const expected = { copied: ['deploy'], errors: [`Couldn't copy big to .floqix in ${project}: Its files come to more than 20 MB, the most Floqix copies.`] };
  assert.deepEqual({ copied: fs.readdirSync(path.join(project, '.floqix', 'skills')), errors: errors() }, expected);
});

test("a project whose folder isn't there is logged, and not made", async (t) => {
  // Given
  const project = path.join(Testing.tempFolder(), 'gone');
  const errors = errorsOf(t);

  // When
  await folderOf(project).fill([]);

  // Then
  assert.deepEqual({ there: fs.existsSync(project), errors: errors() }, { there: false, errors: [`Couldn't make .floqix in ${project}: There's no folder at ${project}.`] });
});

test('a project on a host gets its copies there', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const client = clientOf(t, () => server.connectCommand());
  await client.connected();

  // When
  await folderOf(server.folder, client).fill([new SkillCustomization(skillFolder('deploy', '# Deploy'))]);

  // Then
  assert.equal(read(server.folder, 'skills', 'deploy', 'SKILL.md'), '# Deploy');
});

test("the copy of what's been turned off in a project on a host is deleted there", async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const client = clientOf(t, () => server.connectCommand());
  await client.connected();
  const folder = folderOf(server.folder, client);
  const skills = ['deploy', 'review'].map((name) => new SkillCustomization(skillFolder(name)));
  await folder.fill(skills);

  // When
  folder.switchTo(new ProjectSwitches(['skills/deploy']));
  await folder.fill(skills);

  // Then
  assert.deepEqual(fs.readdirSync(path.join(server.folder, '.floqix', 'skills')), ['review']);
});

test("a project on a host the app can't reach is left as it is, with nothing logged", async (t) => {
  // Given
  const project = Testing.tempFolder();
  const errors = errorsOf(t);
  const client = clientOf(t, () => Promise.reject(new Error('No route to host')));

  // When
  await folderOf(project, client).fill([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.deepEqual({ made: fs.readdirSync(project), errors: errors() }, { made: [], errors: [] });
});

test('a project on a host whose host server is from before it could make the folder gets none, with nothing logged', async (t) => {
  // Given
  const errors = errorsOf(t);
  const client = clientOf(t, async () => new MockHostServer({ account: new MockAccount(), old: true }));
  await client.connected();

  // When
  await folderOf('/workspace/garden', client).copy([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.deepEqual(errors(), []);
});

test('a copy just made is synced, and says when it was', async (t) => {
  // Given
  stopTimeAt(t, 1_000_000);
  const folder = folderOf(Testing.tempFolder());
  const skill = new SkillCustomization(skillFolder('deploy'));
  await folder.fill([skill]);

  // When
  const checked = await folder.check([skill]);

  // Then
  assert.deepEqual(checked, [{ id: 'skills/deploy', state: 'synced', syncedAt: 1_000_000 }]);
});

test("each copy that isn't the same as yours says why", async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  const [older, edited] = [skillFolder('older'), skillFolder('edited')];
  await folder.fill([new SkillCustomization(older), new SkillCustomization(edited)]);
  fs.writeFileSync(path.join(older, 'SKILL.md'), 'Yours');
  fs.writeFileSync(path.join(project, '.floqix', 'skills', 'edited', 'SKILL.md'), "The project's");

  // When
  const checked = await folder.check([older, edited, skillFolder('missing')].map((each) => new SkillCustomization(each)));

  // Then
  assert.deepEqual(checked.map(({ state }) => state), ['older', 'edited', 'missing']);
});

test('a copy that was changed in the project is the same as yours once it has been resynced', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = folderOf(project);
  const skill = new SkillCustomization(skillFolder('deploy', 'Yours'));
  await folder.fill([skill]);
  fs.writeFileSync(path.join(project, '.floqix', 'skills', 'deploy', 'SKILL.md'), "The project's");

  // When
  const { state } = await folder.resync(skill);

  // Then
  assert.deepEqual({ state, text: read(project, 'skills', 'deploy', 'SKILL.md') }, { state: 'synced', text: 'Yours' });
});

test("a copy that can't be written says why, now and each time it's checked", async () => {
  // Given
  const project = Testing.tempFolder();
  linkSkills(project);
  const folder = folderOf(project);
  const skill = new SkillCustomization(skillFolder('deploy'));

  // When
  const resynced = await folder.resync(skill);

  // Then
  const failed = { id: 'skills/deploy', state: 'failed', problem: '.floqix/skills is a link, so Floqix writes nothing there.' };
  assert.deepEqual([resynced, ...(await folder.check([skill]))], [failed, failed]);
});

test("a copy that couldn't be written says nothing of it once it has been", async (t) => {
  // Given
  errorsOf(t);
  const project = Testing.tempFolder();
  linkSkills(project);
  const folder = folderOf(project);
  const skill = new SkillCustomization(skillFolder('deploy'));
  await folder.fill([skill]);
  fs.rmSync(path.join(project, '.floqix', 'skills'));
  await folder.resync(skill);

  // When
  const checked = await folder.check([skill]);

  // Then
  assert.deepEqual(checked.map(({ state, problem }) => ({ state, problem })), [{ state: 'synced', problem: undefined }]);
});

test("a skill that can't be copied says why, until it can", async (t) => {
  // Given
  errorsOf(t);
  const folder = folderOf(Testing.tempFolder());
  const big = skillFolder('big');
  fs.writeFileSync(path.join(big, 'model.bin'), Buffer.alloc(20 * 1024 * 1024 + 1));
  await folder.fill([new SkillCustomization(big)]);
  const before = await folder.check([new SkillCustomization(big)]);
  fs.rmSync(path.join(big, 'model.bin'));

  // When
  const after = await folder.check([new SkillCustomization(big)]);

  // Then
  const expected = [{ id: 'skills/big', state: 'uncopiable', problem: 'Its files come to more than 20 MB, the most Floqix copies.' }, { id: 'skills/big', state: 'missing' }];
  assert.deepEqual([...before, ...after], expected);
});

test("a project whose folder isn't there has no copies to tell of", async () => {
  // Given
  const folder = folderOf(path.join(Testing.tempFolder(), 'gone'));

  // When
  const checked = await folder.check([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.deepEqual(checked, [{ id: 'skills/deploy', state: 'no-folder' }]);
});

test("copies are checked once what's being copied has been", async () => {
  // Given
  const folder = folderOf(Testing.tempFolder());
  const skill = new SkillCustomization(skillFolder('deploy'));
  void folder.fill([skill]);

  // When
  const checked = await folder.check([skill]);

  // Then
  assert.deepEqual(checked.map(({ state }) => state), ['synced']);
});

test('the copies in a project on a host are told as they are there', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const client = clientOf(t, () => server.connectCommand());
  await client.connected();
  const folder = folderOf(server.folder, client);
  const [deploy, review] = ['deploy', 'review'].map((name) => new SkillCustomization(skillFolder(name)));
  await folder.fill([deploy, review]);
  fs.writeFileSync(path.join(server.folder, '.floqix', 'skills', 'review', 'SKILL.md'), "The project's");

  // When
  const checked = await folder.check([deploy, review]);

  // Then
  assert.deepEqual(checked.map(({ state }) => state), ['synced', 'edited']);
});

test("a copy on a host the app can't reach any more says when it was last synced", async (t) => {
  // Given
  stopTimeAt(t, 1_000_000);
  const server = new MockHostServer({ account: new MockAccount() });
  const client = clientOf(t, async () => server);
  await client.connected();
  const folder = folderOf('/workspace/garden', client);
  const skill = new SkillCustomization(skillFolder('deploy'));
  await folder.fill([skill]);
  server.kill();
  await Testing.waitFor(() => client.status() !== 'connected');

  // When
  const checked = await folder.check([skill]);

  // Then
  assert.deepEqual(checked, [{ id: 'skills/deploy', state: 'offline', syncedAt: 1_000_000 }]);
});

test("a host whose host server is from before it could tell says so for each copy", async (t) => {
  // Given
  const client = clientOf(t, async () => new MockHostServer({ account: new MockAccount(), old: true }));
  await client.connected();

  // When
  const checked = await folderOf('/workspace/garden', client).check([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.deepEqual(checked, [{ id: 'skills/deploy', state: 'outdated' }]);
});
