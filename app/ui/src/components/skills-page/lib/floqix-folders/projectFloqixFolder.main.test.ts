// Tests for the .floqix folder of a project (projectFloqixFolder.main.ts), on the local machine
// and on a host, whose host server runs in the test's process (see TestHostServer), or is a mock
// of one (see MockHostServer), such as one from before it could make such a folder. How the folder
// itself is written is tested beside FloqixFolder, in app/host/src/floqix-folder/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import { Wait } from '../../../../../../host/src/test-helpers/wait.ts';
import type { ConnectCommand } from '../../../../lib/hostServerConnection.main.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { TestHostClient } from '../../../../lib/host-clients/host-client/testHostClient.main.ts';
import { MockAccount } from '../../../../lib/mock-hosts/mock-host-server/mockAccount.main.ts';
import { MockHostServer } from '../../../../lib/mock-hosts/mock-host-server/mockHostServer.main.ts';
import { ProjectSwitches } from '../../../../lib/projectSwitches.ts';
import { TestHostServer } from '../../../../lib/testHostServer.main.ts';
import { McpServerCustomization } from './customization/mcpServerCustomization.main.ts';
import { PluginCustomization } from './customization/pluginCustomization.main.ts';
import { SkillCustomization } from './customization/skillCustomization.main.ts';
import { ProjectFloqixFolder } from './projectFloqixFolder.main.ts';

// The app that the tests are, by its ID.
const APP = 'this-app';

// The .floqix folder of the project in the folder project, on the local machine, or on the host that
// client is the app's client of.
function folderOf(project: string, client?: HostClient) {
  return new ProjectFloqixFolder(project, APP, client);
}

// A skill called name, whose SKILL.md says text, in a folder of the test's own.
function skillFolder(name: string, text = '') {
  const folder = path.join(TempFolder.make(), name);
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

// Has the app lose its connection to the host that client is the app's client of, whose host server is
// server, and get it back once what meanwhile does is done.
async function whileOffline(t: TestContext, server: TestHostServer, client: TestHostClient, meanwhile: () => Promise<void>) {
  const { mock } = t.mock.method(server, 'connectCommand', () => Promise.reject(new Error('No route to host')));
  await server.dropConnections();
  await Wait.until(() => client.status() !== 'connected');
  await meanwhile();
  mock.restore();
  await client.connected();
}

// Has nothing be written where the .floqix folder of project keeps its skills, as Floqix writes
// nothing through a link, which a repository from elsewhere can have there.
function linkSkills(project: string) {
  fs.mkdirSync(path.join(project, '.floqix'));
  fs.symlinkSync(TempFolder.make(), path.join(project, '.floqix', 'skills'), 'junction');
}

// What the app logs as errors in the test, which are then not printed.
function errorsOf(t: TestContext) {
  const { mock } = t.mock.method(console, 'error', () => {});
  return () => mock.calls.map((call) => String(call.arguments[0]));
}

test('a project on the local machine gets a copy of each skill, plugin and MCP server', async () => {
  // Given
  const project = TempFolder.make();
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
  const project = TempFolder.make();

  // When
  await folderOf(project).fill([]);

  // Then
  assert.match(read(project, 'CLAUDE.md'), /DO NOT modify this directory/);
});

test('a skill that changes after it was copied is not copied again', async () => {
  // Given
  const project = TempFolder.make();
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
  const project = TempFolder.make();
  const folder = folderOf(project);
  await folder.fill([new SkillCustomization(skillFolder('deploy', 'Before'))]);

  // When
  await folder.copy([new SkillCustomization(skillFolder('deploy', 'After'))]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'After');
});

test("a skill added anew isn't copied again as it changes after that", async () => {
  // Given
  const project = TempFolder.make();
  const folder = folderOf(project);
  const skill = skillFolder('deploy', 'Before');
  await folder.copy([new SkillCustomization(skill)]);
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'After');

  // When
  await folder.fill([new SkillCustomization(skill)]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'Before');
});

test('copies asked for at once are written one after another, so none is lost', async () => {
  // Given
  const project = TempFolder.make();
  const folder = folderOf(project);
  const names = ['github', 'notes', 'sentry'];

  // When
  await Promise.all(names.map((name) => folder.copy([new McpServerCustomization({ name, config: { command: name } })])));

  // Then
  assert.deepEqual(Object.keys(JSON.parse(read(project, '.mcp.json')).mcpServers), names);
});

test("copies that another app wrote, as in a project from someone else's machine, are replaced by yours", async () => {
  // Given
  const project = TempFolder.make();
  await new ProjectFloqixFolder(project, 'another-app').fill([new SkillCustomization(skillFolder('deploy', 'Theirs'))]);

  // When
  await folderOf(project).fill([new SkillCustomization(skillFolder('deploy', 'Yours'))]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'Yours');
});

test("a folder that has copies from before is refilled with yours as they are now, without what's off", async () => {
  // Given
  const project = TempFolder.make();
  await folderOf(project).fill([new SkillCustomization(skillFolder('deploy', 'Before')), new SkillCustomization(skillFolder('review'))]);
  const folder = folderOf(project);
  folder.switchTo(new ProjectSwitches(['skills/review']));

  // When
  await folder.refill([new SkillCustomization(skillFolder('deploy', 'After')), new SkillCustomization(skillFolder('review'))]);

  // Then
  const skills = fs.readdirSync(path.join(project, '.floqix', 'skills')).map((name) => [name, read(project, 'skills', name, 'SKILL.md')]);
  assert.deepEqual(skills, [['deploy', 'After']]);
});

test("a folder that has been refilled isn't again as what's copied there changes", async () => {
  // Given
  const project = TempFolder.make();
  const skill = skillFolder('deploy', 'Before');
  await folderOf(project).fill([new SkillCustomization(skill)]);
  const folder = folderOf(project);
  await folder.refill([new SkillCustomization(skill)]);
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'After');

  // When
  await folder.fill([new SkillCustomization(skill)]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'Before');
});

test('a plugin that has a copy from before, and that Claude Code lists only once the folder has been refilled, is copied anew too', async () => {
  // Given
  const project = TempFolder.make();
  await folderOf(project).fill([new PluginCustomization('review@acme', skillFolder('review', 'Before'))]);
  const folder = folderOf(project);
  await folder.refill([]);

  // When
  await folder.fill([new PluginCustomization('review@acme', skillFolder('review', 'After'))]);

  // Then
  assert.equal(read(project, 'plugins', 'review@acme', 'SKILL.md'), 'After');
});

test("what's off in a project isn't copied there, whether it was added before or after", async () => {
  // Given
  const project = TempFolder.make();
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
  const project = TempFolder.make();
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
  const project = TempFolder.make();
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
  const project = TempFolder.make();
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
  const folder = folderOf(TempFolder.make());

  // When
  const changed = [[], ['skills/deploy'], ['skills/deploy'], []].map((off) => folder.switchTo(new ProjectSwitches(off)));

  // Then
  assert.deepEqual(changed, [false, true, false, true]);
});

test("a folder is Floqix's own once it has been filled, unless Floqix can't use it, or its host can't make one yet", async (t) => {
  // Given
  errorsOf(t);
  const client = clientOf(t, async () => new MockHostServer({ account: new MockAccount(), old: true }));
  await client.connected();
  const withLink = TempFolder.make();
  linkSkills(withLink);
  const folders = [folderOf(TempFolder.make()), folderOf(withLink), folderOf('/workspace/garden', client)];

  // When
  const own = [folders.map((folder) => folder.isOwn())];
  for (const folder of folders) await folder.fill([]);
  own.push(folders.map((folder) => folder.isOwn()));

  // Then
  assert.deepEqual(own, [
    [undefined, undefined, undefined],
    [true, false, false],
  ]);
});

test("a folder on a host is still Floqix's own while the app can't reach the host", async (t) => {
  // Given
  const server = new MockHostServer({ account: new MockAccount() });
  const client = clientOf(t, async () => server);
  await client.connected();
  const folder = folderOf('/workspace/garden', client);
  await folder.fill([]);
  server.kill();
  await Wait.until(() => client.status() !== 'connected');

  // When
  await folder.fill([]);

  // Then
  assert.equal(folder.isOwn(), true);
});

test("a folder lacks the copy of what couldn't be copied, but not of what's still to be", async (t) => {
  // Given
  errorsOf(t);
  const folder = folderOf(TempFolder.make());
  const [deploy, secrets] = ['deploy', 'secrets'].map((name) => skillFolder(name));
  fs.symlinkSync(TempFolder.make(), path.join(secrets, 'keys'), 'junction');

  // When
  await folder.fill([deploy, secrets].map((skill) => new SkillCustomization(skill)));

  // Then
  const lacks = ['deploy', 'secrets', 'pdf'].map((name) => folder.lacksCopy(`skills/${name}`));
  assert.deepEqual(lacks, [false, true, false]);
});

test("a folder no longer lacks the copy of what couldn't be copied once it has been", async (t) => {
  // Given
  errorsOf(t);
  const folder = folderOf(TempFolder.make());
  const secrets = skillFolder('secrets');
  const link = path.join(secrets, 'keys');
  fs.symlinkSync(TempFolder.make(), link, 'junction');
  await folder.fill([new SkillCustomization(secrets)]);
  fs.unlinkSync(link);

  // When
  await folder.resync(new SkillCustomization(secrets));

  // Then
  assert.equal(folder.lacksCopy('skills/secrets'), false);
});

test("a folder doesn't lack the copy of what can't be copied anew, as the one from before stays", async (t) => {
  // Given
  errorsOf(t);
  const folder = folderOf(TempFolder.make());
  const deploy = skillFolder('deploy');
  await folder.fill([new SkillCustomization(deploy)]);
  fs.symlinkSync(TempFolder.make(), path.join(deploy, 'keys'), 'junction');

  // When
  await folder.copy([new SkillCustomization(deploy)]);

  // Then
  assert.equal(folder.lacksCopy('skills/deploy'), false);
});

test('a folder that Floqix cannot use lacks every copy', async (t) => {
  // Given
  errorsOf(t);
  const project = TempFolder.make();
  linkSkills(project);
  const folder = folderOf(project);

  // When
  await folder.fill([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.equal(folder.lacksCopy('skills/deploy'), true);
});

test('a folder says whether one of some copies has been written since a time', async (t) => {
  // Given
  stopTimeAt(t, 1000);
  const folder = folderOf(TempFolder.make());
  await folder.fill([new SkillCustomization(skillFolder('deploy'))]);

  // When
  const written = [
    { ids: ['skills/review', 'skills/deploy'], since: 999 },
    { ids: ['skills/deploy'], since: 1000 },
    { ids: ['skills/review'], since: 0 },
  ].map(({ ids, since }) => folder.hasWritten(ids, since));

  // Then
  assert.deepEqual(written, [true, false, false]);
});

test("a skill that can't be copied is logged, and the rest are copied", async (t) => {
  // Given
  const project = TempFolder.make();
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
  const project = path.join(TempFolder.make(), 'gone');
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
  const project = TempFolder.make();
  const errors = errorsOf(t);
  const client = clientOf(t, () => Promise.reject(new Error('No route to host')));

  // When
  await folderOf(project, client).fill([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.deepEqual({ made: fs.readdirSync(project), errors: errors() }, { made: [], errors: [] });
});

test("what's to be copied anew while the app can't reach a project's host is once it can, and the rest stays as it was", async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const client = clientOf(t, () => server.connectCommand());
  await client.connected();
  const folder = folderOf(server.folder, client);
  const skills = ['deploy', 'review', 'pdf'].map((name) => skillFolder(name, 'Before'));
  const [deploy, review, pdf] = skills.map((skill) => new SkillCustomization(skill));
  await folder.fill([deploy, review, pdf]);
  await whileOffline(t, server, client, async () => {
    for (const skill of skills) fs.writeFileSync(path.join(skill, 'SKILL.md'), 'After');
    await folder.copy([deploy]);
    folder.switchTo(new ProjectSwitches(['skills/review']));
    await folder.fill([deploy, review, pdf]);
    folder.switchTo(new ProjectSwitches());
  });

  // When
  await folder.fill([deploy, review, pdf]);

  // Then
  const copies = ['deploy', 'review', 'pdf'].map((name) => read(server.folder, 'skills', name, 'SKILL.md'));
  assert.deepEqual(copies, ['After', 'After', 'Before']);
});

test("a folder that has copies from before is refilled once the app can reach its project's host", async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const client = clientOf(t, () => server.connectCommand());
  await client.connected();
  await folderOf(server.folder, client).fill([new SkillCustomization(skillFolder('deploy', 'Before'))]);
  const folder = folderOf(server.folder, client);
  const yours = [new SkillCustomization(skillFolder('deploy', 'After'))];
  await whileOffline(t, server, client, () => folder.refill(yours));

  // When
  await folder.fill(yours);

  // Then
  assert.equal(read(server.folder, 'skills', 'deploy', 'SKILL.md'), 'After');
});

test('a project on a host whose host server is from before claude loaded copies gets none, with nothing logged', async (t) => {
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
  const folder = folderOf(TempFolder.make());
  const skill = new SkillCustomization(skillFolder('deploy'));
  await folder.fill([skill]);

  // When
  const checked = await folder.check([skill]);

  // Then
  assert.deepEqual(checked, [{ id: 'skills/deploy', state: 'synced', syncedAt: 1_000_000 }]);
});

test("each copy that isn't the same as yours says why", async () => {
  // Given
  const project = TempFolder.make();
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
  const project = TempFolder.make();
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
  const project = TempFolder.make();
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
  const project = TempFolder.make();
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
  const folder = folderOf(TempFolder.make());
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
  const folder = folderOf(path.join(TempFolder.make(), 'gone'));

  // When
  const checked = await folder.check([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.deepEqual(checked, [{ id: 'skills/deploy', state: 'no-folder' }]);
});

test("copies are checked once what's being copied has been", async () => {
  // Given
  const folder = folderOf(TempFolder.make());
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
  await Wait.until(() => client.status() !== 'connected');

  // When
  const checked = await folder.check([skill]);

  // Then
  assert.deepEqual(checked, [{ id: 'skills/deploy', state: 'offline', syncedAt: 1_000_000 }]);
});

test("a host whose host server is from before claude loaded copies says so for each of them", async (t) => {
  // Given
  const client = clientOf(t, async () => new MockHostServer({ account: new MockAccount(), old: true }));
  await client.connected();

  // When
  const checked = await folderOf('/workspace/garden', client).check([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.deepEqual(checked, [{ id: 'skills/deploy', state: 'outdated' }]);
});
