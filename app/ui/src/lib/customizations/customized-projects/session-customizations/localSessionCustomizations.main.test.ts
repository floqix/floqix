// Tests for what the claude of a session on the local machine has of what you've added to Claude
// (localSessionCustomizations.main.ts, with sessionCustomizations.main.ts). What the arguments and the
// settings here do in Claude Code was tried on claude 2.1.357, as its notes say (see "What Claude has in
// a project" in src/lib/customizations/customized-projects/CLAUDE.md).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { LinkedSkills } from '../../../../../../host/src/linked-skills/linkedSkills.ts';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import { TestHostClient } from '../../../host-clients/host-client/testHostClient.main.ts';
import { MockHostServer } from '../../../mock-host-server/mockHostServer.main.ts';
import { MockClaudeAccount } from '../../../mockClaudeAccount.main.ts';
import { TestSessionCustomizations } from './testSessionCustomizations.main.ts';

// Your personal skills' folder, which has the skill deploy, and one elsewhere with skills in it.
const PERSONAL = TempFolder.make();
const DOWNLOADS = TempFolder.make();
writeSkill(PERSONAL, 'deploy');
const [DEPLOY, PDF, LINT, DRAW] = ['deploy', 'pdf', 'lint', 'draw'].map((name) => writeSkill(DOWNLOADS, name));

// Writes a skill called name in the folder skills, whose SKILL.md says where it is, and gives its own
// folder.
function writeSkill(skills: string, name: string) {
  const skill = path.join(skills, name);
  fs.mkdirSync(skill, { recursive: true });
  fs.writeFileSync(path.join(skill, 'SKILL.md'), skill);
  return skill;
}

// What the claude of a session in project has with what has its ID in off turned off there, and with
// the skills in skillFolders in your list. Your MCP servers are the mock's: github, sentry and
// notes-db, and the connector claude.ai Linear.
function customizations(off: string[], skillFolders: string[] = [], project = TempFolder.make()) {
  return TestSessionCustomizations.local(project, skillFolders, off, { personal: PERSONAL });
}

// Where each skill is that claude finds in the folder that args gives it, by the skill's name.
function skillsIn([, folder]: string[]) {
  const skills = path.join(folder, '.claude', 'skills');
  return Object.fromEntries(fs.readdirSync(skills).map((name) => [name, fs.readFileSync(path.join(skills, name, 'SKILL.md'), 'utf8')]));
}

// The app's client of the host server on the local machine, a mock that has every copy that it's asked
// about (see MockHostServer), once it's connected.
async function localMachine(t: TestContext) {
  const client = new TestHostClient(async () => new MockHostServer({ account: new MockClaudeAccount(), local: true }), TestHostClient.LOCAL_MACHINE);
  t.after(() => client.close());
  await client.connected();
  return client;
}

test("claude loads each skill that's in your list and on from where it is, unless it finds one by its name by itself", () => {
  // Given
  const project = TempFolder.make();
  writeSkill(path.join(project, '.claude', 'skills'), 'lint');
  const session = customizations(['skills/draw'], [PDF, DEPLOY, LINT, DRAW], project);

  // When
  const args = session.args();

  // Then
  assert.deepEqual({ flag: args[0], skills: skillsIn(args) }, { flag: '--add-dir', skills: { pdf: PDF } });
});

test('claude may read the folders of the skills that it loads from where they are', () => {
  // Given
  const session = customizations(['skills/draw'], [PDF, LINT, DRAW]);

  // When
  const folders = session.foldersToRead();

  // Then
  assert.deepEqual(folders, [PDF, LINT]);
});

test('claude starts with nothing of yours where it finds all of it by itself, and without a skill whose folder is gone', async () => {
  // Given
  const session = customizations([], [path.join(PERSONAL, 'deploy'), path.join(DOWNLOADS, 'gone')]);

  // When
  const { skills } = await session.toLoad();

  // Then
  assert.deepEqual({ args: session.args(), folders: session.foldersToRead(), skills }, { args: [], folders: [], skills: [] });
});

test("claude loads a copy of a skill that a link can't lead to, as on Windows when it's on another machine", async (t) => {
  // Given
  const links = new LinkedSkills(TempFolder.make());
  t.mock.method(links, 'canLink', (folder: string) => folder !== PDF);
  const session = TestSessionCustomizations.local(TempFolder.make(), [PDF, LINT], [], { personal: PERSONAL, links, client: await localMachine(t) });

  // When
  const [linked, { skills, plugins, mcpServers }] = [skillsIn(session.args()), await session.toLoad()];

  // Then
  assert.deepEqual({ linked, copied: skills.map(({ name }) => name), plugins, mcpServers }, { linked: { lint: LINT }, copied: ['pdf'], plugins: [], mcpServers: [] });
});

test("claude starts without your skills when the links to them can't be made, as on a full disk", (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  const links = new LinkedSkills(TempFolder.make());
  t.mock.method(links, 'canLink', () => true);
  t.mock.method(links, 'folderWith', () => {
    throw new Error('ENOSPC: no space left on device');
  });
  const session = TestSessionCustomizations.local(TempFolder.make(), [PDF], [], { personal: PERSONAL, links });

  // When
  const args = session.args();

  // Then
  assert.deepEqual(args, []);
});

test("claude has a skill from Floqix when it's in your list and on, unless you have a personal one by its name, or the project one of its own", () => {
  // Given
  const project = TempFolder.make();
  writeSkill(path.join(project, '.claude', 'skills'), 'lint');
  const session = customizations(['skills/draw'], [PDF, DEPLOY, LINT, DRAW], project);

  // When
  const given = ['pdf', 'deploy', 'lint', 'draw', 'seed-data'].filter((name) => session.gives(name));

  // Then
  assert.deepEqual(given, ['pdf']);
});

test('with everything on, claude needs no settings', () => {
  // Given
  const all = customizations([], [path.join(PERSONAL, 'deploy'), PDF]);

  // When
  const settings = all.settings();

  // Then
  assert.deepEqual(settings, {});
});

test("a skill that's off is hidden where Claude Code finds it by itself: a personal one, or the project's own", () => {
  // Given
  const project = TempFolder.make();
  const skills = [path.join(PERSONAL, 'deploy'), writeSkill(path.join(project, '.claude', 'skills'), 'seed-data'), PDF];

  // When
  const settings = customizations(['skills/deploy', 'skills/seed-data', 'skills/pdf'], skills, project).settings();

  // Then
  assert.deepEqual(settings, { skillOverrides: { deploy: 'off', 'seed-data': 'off' } });
});

test("a skill that's off is hidden where you have a personal one by its name, such as a link to it", () => {
  // Given
  const session = customizations(['skills/deploy'], [DEPLOY]);

  // When
  const settings = session.settings();

  // Then
  assert.deepEqual(settings, { skillOverrides: { deploy: 'off' } });
});

test("a personal skill that you've taken off your list isn't hidden, as nothing would show that it's off", () => {
  // Given
  const session = customizations(['skills/deploy'], []);

  // When
  const settings = session.settings();

  // Then
  assert.deepEqual(settings, {});
});

test("the project's own skill isn't hidden when another by its name is off", () => {
  // Given
  const project = TempFolder.make();
  writeSkill(path.join(project, '.claude', 'skills'), 'pdf');

  // When
  const settings = customizations(['skills/pdf'], [PDF], project).settings();

  // Then
  assert.deepEqual(settings, {});
});

test("a skill that's off isn't hidden in a session it's installed in", () => {
  // Given
  const deploy = path.join(PERSONAL, 'deploy');

  // When
  const settings = customizations(['skills/deploy'], [deploy]).settings(new Map([['7:deploy', deploy]]));

  // Then
  assert.deepEqual(settings, { skillOverrides: { deploy: 'on' } });
});

test('a skill that is on in the project, and installed in the session too, is listed once', () => {
  // Given
  const session = customizations([], [PDF]);

  // When
  const settings = session.settings(new Map([['7:pdf', PDF]]));

  // Then
  assert.deepEqual(settings, { skillOverrides: { '7:pdf': 'off' } });
});

test('a skill installed in the session is still there where the project has one of its own by that name', () => {
  // Given
  const project = TempFolder.make();
  writeSkill(path.join(project, '.claude', 'skills'), 'pdf');

  // When
  const settings = customizations([], [PDF], project).settings(new Map([['7:pdf', PDF]]));

  // Then
  assert.deepEqual(settings, {});
});

test('a skill installed in the session is still there where you have another personal one by its name', () => {
  // Given
  const session = customizations([], [DEPLOY]);

  // When
  const settings = session.settings(new Map([['7:deploy', DEPLOY]]));

  // Then
  assert.deepEqual(settings, {});
});

test("of two skills whose folders have one name, the one that Floqix doesn't give claude is still there when it's installed", () => {
  // Given
  const last = writeSkill(TempFolder.make(), 'pdf');

  // When
  const settings = customizations([], [PDF, last]).settings(new Map([['7:pdf', PDF]]));

  // Then
  assert.deepEqual(settings, {});
});

test("a plugin that's off is disabled", () => {
  // Given
  const session = customizations(['plugins/review@acme']);

  // When
  const settings = session.settings();

  // Then
  assert.deepEqual(settings, { enabledPlugins: { 'review@acme': false } });
});

test("an MCP server that's off is blocked, and so is a connector, but not one you no longer have", () => {
  // Given
  const session = customizations(['mcpServers/github', 'mcpServers/claude.ai Linear', 'mcpServers/gone']);

  // When
  const settings = session.settings();

  // Then
  assert.deepEqual(settings, { deniedMcpServers: [{ serverName: 'github' }, { serverName: 'claude.ai Linear' }] });
});

test("an MCP server that's off isn't blocked where the project has one of its own by that name", () => {
  // Given
  const project = TempFolder.make();
  fs.writeFileSync(path.join(project, '.mcp.json'), JSON.stringify({ mcpServers: { github: { command: 'gh' } } }));

  // When
  const settings = customizations(['mcpServers/github'], [], project).settings();

  // Then
  assert.deepEqual(settings, {});
});

test('a claude has the same as another only while the same is on, of the same skills', () => {
  // Given
  const now = customizations(['skills/pdf'], [DEPLOY, PDF]);

  // When
  const same = [customizations(['skills/pdf'], [DEPLOY, PDF]), customizations([], [DEPLOY, PDF]), customizations(['skills/pdf'], [DEPLOY]), undefined].map((other) => now.isSameAs(other?.kept()));

  // Then
  assert.deepEqual(same, [true, false, false, false]);
});

test("a claude doesn't have the same as one that starts once the project has a skill of its own by the name of one in your list", () => {
  // Given
  const project = TempFolder.make();
  const before = customizations([], [PDF], project).kept();

  // When
  writeSkill(path.join(project, '.claude', 'skills'), 'pdf');

  // Then
  assert.equal(customizations([], [PDF], project).isSameAs(before), false);
});

test('what Floqix gives claude stays as it was when claude started', () => {
  // Given
  const project = TempFolder.make();
  const session = customizations([], [PDF], project);
  const before = session.args();

  // When
  writeSkill(path.join(project, '.claude', 'skills'), 'pdf');

  // Then
  assert.deepEqual([session.args(), session.kept().givenSkills], [before, [PDF]]);
});
