// Tests for what the claude of a session on the local machine has of what you've added to Claude
// (localSessionCustomizations.main.ts, with sessionCustomizations.main.ts). What the settings here do
// in Claude Code was tried on claude 2.1.357, as its notes say (see "What Claude has in a project" in
// src/lib/customizations/floqix-folders/CLAUDE.md).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import { TestSessionCustomizations } from './testSessionCustomizations.main.ts';

// Your personal skills' folder, which has the skill deploy, and one elsewhere with skills in it.
const PERSONAL = TempFolder.make();
const DOWNLOADS = path.resolve('/home/sam/skills');
writeSkill(PERSONAL, 'deploy');

// Writes a skill called name in the folder skills, and gives its own folder.
function writeSkill(skills: string, name: string) {
  const skill = path.join(skills, name);
  fs.mkdirSync(skill, { recursive: true });
  fs.writeFileSync(path.join(skill, 'SKILL.md'), '');
  return skill;
}

// Writes a skill called name, in a folder of the test's own, that Floqix copies to no project, as it
// has a link that leads out of its folder, and gives its folder.
function writeUncopiable(name: string) {
  const skill = writeSkill(TempFolder.make(), name);
  fs.symlinkSync(TempFolder.make(), path.join(skill, 'data'), 'junction');
  return skill;
}

// What the claude of a session in project has with what has its ID in off turned off there, and with
// the skills in skillFolders in your list. Your MCP servers are the mock's: github, sentry and
// notes-db, and the connector claude.ai Linear.
function customizations(off: string[], skillFolders: string[] = [], project = TempFolder.make()) {
  return TestSessionCustomizations.local(project, skillFolders, off, PERSONAL);
}

test('with everything on, claude needs no settings', () => {
  // Given
  const all = customizations([], [path.join(PERSONAL, 'deploy'), path.join(DOWNLOADS, 'pdf')]);

  // When
  const settings = all.settings();

  // Then
  assert.deepEqual(settings, {});
});

test("a skill that's off is hidden where Claude Code finds it by itself: a personal one, or the project's own", () => {
  // Given
  const project = TempFolder.make();
  const skills = [path.join(PERSONAL, 'deploy'), writeSkill(path.join(project, '.claude', 'skills'), 'seed-data'), path.join(DOWNLOADS, 'pdf')];

  // When
  const settings = customizations(['skills/deploy', 'skills/seed-data', 'skills/pdf'], skills, project).settings();

  // Then
  assert.deepEqual(settings, { skillOverrides: { deploy: 'off', 'seed-data': 'off' } });
});

test("a skill that's off is hidden where you have a personal one by its name, such as a link to it", () => {
  // Given
  const session = customizations(['skills/deploy'], [path.join(DOWNLOADS, 'deploy')]);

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
  const settings = customizations(['skills/pdf'], [path.join(DOWNLOADS, 'pdf')], project).settings();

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
  const pdf = path.join(DOWNLOADS, 'pdf');

  // When
  const settings = customizations([], [pdf]).settings(new Map([['7:pdf', pdf]]));

  // Then
  assert.deepEqual(settings, { skillOverrides: { '7:pdf': 'off' } });
});

test('a skill installed in the session is still there where the project has one of its own by that name', () => {
  // Given
  const project = TempFolder.make();
  writeSkill(path.join(project, '.claude', 'skills'), 'pdf');
  const pdf = path.join(DOWNLOADS, 'pdf');

  // When
  const settings = customizations([], [pdf], project).settings(new Map([['7:pdf', pdf]]));

  // Then
  assert.deepEqual(settings, {});
});

test('a skill installed in the session is still there where you have another personal one by its name', () => {
  // Given
  const deploy = path.join(DOWNLOADS, 'deploy');

  // When
  const settings = customizations([], [deploy]).settings(new Map([['7:deploy', deploy]]));

  // Then
  assert.deepEqual(settings, {});
});

test('of two skills whose folders have one name, the one that the project has no copy of is still there when it is installed', () => {
  // Given
  const [first, last] = [path.join(DOWNLOADS, 'pdf'), path.resolve('/work/skills/pdf')];

  // When
  const settings = customizations([], [first, last]).settings(new Map([['7:pdf', first]]));

  // Then
  assert.deepEqual(settings, {});
});

test("a skill that's on, but couldn't be copied, is still there when it is installed in the session", async (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  const model = writeUncopiable('model');
  const all = customizations([], [model]);
  await all.copies();

  // When
  const settings = all.settings(new Map([['7:model', model]]));

  // Then
  assert.deepEqual(settings, {});
});

test("claude lacks the copy of a skill that's on and couldn't be copied, unless there's another by its name, a personal one or the project's own", async (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  const project = TempFolder.make();
  writeSkill(path.join(project, '.claude', 'skills'), 'lint');
  const skills = [...['model', 'deploy', 'lint', 'draw'].map(writeUncopiable), writeSkill(TempFolder.make(), 'pdf')];
  const all = customizations(['skills/draw'], skills, project);
  await all.copies();

  // When
  const missing = skills.filter((skill) => all.isCopyMissing(skill)).map((skill) => path.basename(skill));

  // Then
  assert.deepEqual(missing, ['model']);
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

test("claude has a skill from its copy when it's in your list and on, unless you have a personal one by its name, or the project one of its own", () => {
  // Given
  const project = TempFolder.make();
  writeSkill(path.join(project, '.claude', 'skills'), 'lint');
  const inList = ['pdf', 'deploy', 'lint', 'draw'].map((name) => path.join(DOWNLOADS, name));

  // When
  const copied = ['pdf', 'deploy', 'lint', 'draw', 'seed-data'].filter((name) => customizations(['skills/draw'], inList, project).isCopied(name));

  // Then
  assert.deepEqual(copied, ['pdf']);
});

test('a claude has the same as another only while the same is on, of the same skills', () => {
  // Given
  const [deploy, pdf] = [path.join(DOWNLOADS, 'deploy'), path.join(DOWNLOADS, 'pdf')];
  const now = customizations(['skills/pdf'], [deploy, pdf]);

  // When
  const same = [customizations(['skills/pdf'], [deploy, pdf]), customizations([], [deploy, pdf]), customizations(['skills/pdf'], [deploy]), undefined].map((other) => now.isSameAs(other?.kept()));

  // Then
  assert.deepEqual(same, [true, false, false, false]);
});

test('the app keeps with a claude which copies it was given to load, once it has been', async () => {
  // Given
  const all = customizations([], [path.join(PERSONAL, 'deploy')]);
  const before = all.kept();

  // When
  await all.copies();

  // Then
  assert.deepEqual([before.copies, all.kept().copies?.ids], [undefined, ['skills/deploy']]);
});

test('a claude that was given other copies to load than one that starts now would be has not the same', async () => {
  // Given
  const now = customizations([], [path.join(PERSONAL, 'deploy')]);
  await now.copies();
  const kept = now.kept();

  // When
  const same = [kept, { ...kept, copies: { ids: [], at: Date.now() } }].map((each) => now.isSameAs(each));

  // Then
  assert.deepEqual(same, [true, false]);
});
