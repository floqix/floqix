// Tests for the settings that a session's claude has for what the app adds to it
// (sessionSettings.main.ts). Those at the end start the claude that's installed with them, as the app
// does, and send it no message. They skip themselves where claude isn't installed.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { FloqixFolder } from '../../../../../../host/src/floqix-folder/floqixFolder.ts';
import { TestClaudeProcess } from '../../../../lib/claude-client/testClaudeProcess.main.ts';
import { ProjectSwitches } from '../../../../lib/projectSwitches.ts';
import { MockClaudeMcp } from '../../../skills-page/lib/claude-mcp/mockClaudeMcp.main.ts';
import { SkillCustomization } from '../../../skills-page/lib/floqix-folders/customization/skillCustomization.main.ts';
import { ProjectFloqixFolder } from '../../../skills-page/lib/floqix-folders/projectFloqixFolder.main.ts';
import { HostSessionCustomizations } from '../../../skills-page/lib/floqix-folders/session-customizations/hostSessionCustomizations.main.ts';
import { LocalSessionCustomizations } from '../../../skills-page/lib/floqix-folders/session-customizations/localSessionCustomizations.main.ts';
import { SessionSettings } from './sessionSettings.main.ts';
import { SessionSkills } from './session-skills/sessionSkills.main.ts';

// The name of a skill that's none of yours.
const SKILL = `app-test-skill-${crypto.randomBytes(4).toString('hex')}`;

// What a claude of a session has to load, for the tests that don't start one.
const NOTHING = { folder: '', skills: [], plugins: [], mcpServers: [] };

// A folder for one test, with a space in its name, as the app's data folder can have one. It's
// deleted after the test, once what the test runs there has ended (end), as Windows won't delete a
// folder that claude works in.
function tempFolder(t: TestContext, end = async () => {}) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'session settings '));
  t.after(async () => {
    await end();
    fs.rmSync(folder, { recursive: true, force: true });
  });
  return folder;
}

function makeSkill(folder: string) {
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'SKILL.md'), `---\nname: ${path.basename(folder)}\ndescription: A skill for the tests.\n---\n\nSay hi.\n`);
  return folder;
}

// The folder of a session's chat, with the skills in folders linked into it.
function chatFolder(root: string, folders: string[]) {
  const chat = path.join(root, 'chat-skills', '7');
  SessionSkills.sync(chat, folders);
  return SessionSkills.prepare(chat);
}

// What claude's arguments (args) set.
function settingsIn(args: string[]) {
  return args.map((arg) => (arg === '--settings' ? arg : JSON.parse(arg)));
}

test('claude is given no settings with no skills installed in its session, and nothing off', (t) => {
  // Given
  const additions = { skillsFolder: chatFolder(tempFolder(t), []) };

  // When
  const args = [false, true].map((onHost) => SessionSettings.args(additions, onHost));

  // Then
  assert.deepEqual(args, [[], []]);
});

test('claude is given the folders of the skills installed in its session to read as it starts', (t) => {
  // Given
  const root = tempFolder(t);
  const [docx, pdf] = ['docx', 'pdf'].map((name) => makeSkill(path.join(root, name)));

  // When
  const args = SessionSettings.args({ skillsFolder: chatFolder(root, [pdf, docx]) }, false);

  // Then
  assert.deepEqual(settingsIn(args), ['--settings', { permissions: { additionalDirectories: [docx, pdf] } }]);
});

test("what turns off what's off in the project goes in the same settings", (t) => {
  // Given
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'pdf'));
  const switches = new ProjectSwitches(['plugins/review@acme']);
  const customizations = new LocalSessionCustomizations({ switches, skillFolders: [pdf], load: async () => NOTHING }, root, new MockClaudeMcp());

  // When
  const args = SessionSettings.args({ skillsFolder: chatFolder(root, [pdf]), customizations }, false);

  // Then
  const settings = { permissions: { additionalDirectories: [pdf] }, skillOverrides: { '7:pdf': 'off' }, enabledPlugins: { 'review@acme': false } };
  assert.deepEqual(settingsIn(args), ['--settings', settings]);
});

test("claude on a host is only given what turns off what's off in the project", (t) => {
  // Given
  const root = tempFolder(t);
  const pdf = makeSkill(path.join(root, 'pdf'));
  const customizations = new HostSessionCustomizations({ switches: new ProjectSwitches(['plugins/review@acme']), skillFolders: [pdf], load: async () => NOTHING });

  // When
  const args = SessionSettings.args({ skillsFolder: chatFolder(root, [pdf]), customizations }, true);

  // Then
  assert.deepEqual(settingsIn(args), ['--settings', { enabledPlugins: { 'review@acme': false } }]);
});

test('a claude that runs may no longer read the folders of skills that have been uninstalled', (t) => {
  // Given
  const additions = { skillsFolder: chatFolder(tempFolder(t), []) };

  // When
  const settings = SessionSettings.whileRunning(additions);

  // Then
  assert.deepEqual(settings, { permissions: { additionalDirectories: [] } });
});

// A session in a project whose claude finds a skill called SKILL there by itself, or has it from the
// copy in the project's .floqix folder.
class SkillSession {
  private readonly root: string;
  private readonly project: string;
  private claude?: TestClaudeProcess;

  constructor(t: TestContext) {
    this.root = tempFolder(t, async () => this.claude?.stop());
    this.project = path.join(this.root, 'project');
    fs.mkdirSync(this.project);
  }

  // Makes the skill in the project's own .claude/skills.
  projectSkill() {
    return makeSkill(path.join(this.project, '.claude', 'skills', SKILL));
  }

  // Makes the skill somewhere else.
  otherSkill() {
    return makeSkill(path.join(this.root, 'library', SKILL));
  }

  // The names that claude lists the skill in folder by, which is in your list, as it starts as the
  // app starts it, with what has its ID in off turned off in the project, and with the skills in
  // installed installed in the session.
  async skillNames(folder: string, off: string[], installed: string[]) {
    const switches = new ProjectSwitches(off);
    const floqixFolder = new ProjectFloqixFolder(this.project);
    floqixFolder.switchTo(switches);
    const load = () => floqixFolder.toLoad([new SkillCustomization(folder)], switches, new Promise(() => {}));
    const customizations = new LocalSessionCustomizations({ switches, skillFolders: [folder], load }, this.project, new MockClaudeMcp());
    const skillsFolder = chatFolder(this.root, installed);
    const copies = new FloqixFolder(this.project).argsToLoad(await customizations.copies(), path.join(this.root, 'servers.mcp'), process.env);
    this.claude = new TestClaudeProcess([...copies, '--add-dir', skillsFolder, ...SessionSettings.args({ skillsFolder, customizations }, false)], this.project);
    const commands = (await this.claude.client.initializationResult())?.commands;
    // claude's own list, which the tests only read.
    return ((commands ?? []) as { name: string }[]).map(({ name }) => name).filter((name) => name.includes(SKILL));
  }
}

test("claude doesn't have a skill that's off in the project, not even the project's own", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const session = new SkillSession(t);
  const skill = session.projectSkill();

  // When
  const names = await session.skillNames(skill, [`skills/${SKILL}`], []);

  // Then
  assert.deepEqual(names, []);
});

test("claude has a skill that's off in the project in a session it's installed in", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const session = new SkillSession(t);
  const skill = session.projectSkill();

  // When
  const names = await session.skillNames(skill, [`skills/${SKILL}`], [skill]);

  // Then
  assert.deepEqual(names, [SKILL]);
});

test("claude has a skill that's on in the project from its copy there", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const session = new SkillSession(t);
  const skill = session.otherSkill();

  // When
  const names = await session.skillNames(skill, [], []);

  // Then
  assert.deepEqual(names, [SKILL]);
});

test("claude has a skill that's on in the project once where it's installed in the session too", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const session = new SkillSession(t);
  const skill = session.otherSkill();

  // When
  const names = await session.skillNames(skill, [], [skill]);

  // Then
  assert.deepEqual(names, [SKILL]);
});
