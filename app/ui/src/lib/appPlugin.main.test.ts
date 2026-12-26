// Tests for where the app's own plugin is, which every chat's claude starts with
// (appPlugin.main.ts), the skills in it, and what claude loads from it. npm test runs
// them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ClaudeCommand } from './claudeCommand.main.ts';
import { AppPlugin } from './appPlugin.main.ts';

// The app's folder, which the app runs from when it's run from source.
const APP = path.resolve(import.meta.dirname, '..', '..');

// How long claude has to say which commands it loaded, as it reads its settings, its
// skills and its plugins first.
const ANSWER_MS = 45_000;

// What the tests read of a command claude loaded: its name, and the others it goes by.
type Command = { name?: string; aliases?: string[] };

// What the tests read of a line claude prints: its answer to initialize, with the
// commands it loaded, skills among them.
type Message = {
  type?: string;
  response?: { request_id?: string; response?: { commands?: Command[] } };
};

// A folder for one test, deleted after it, with a space in its name, as the app's folder
// can have one.
function tempFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'app plugin '));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

// Makes a skill's folder at folder, with a SKILL.md that names it for the folder.
function makeSkill(folder: string) {
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'SKILL.md'), `---\nname: ${path.basename(folder)}\ndescription: A skill for the tests.\n---\n\nSay hi.\n`);
}

// Has claude read its settings and skills from an empty folder of the test's own until the
// test ends, so that yours change nothing.
function ownClaudeSettings(t: TestContext) {
  const before = process.env.CLAUDE_CONFIG_DIR;
  process.env.CLAUDE_CONFIG_DIR = tempFolder(t);
  t.after(() => {
    if (before === undefined) delete process.env.CLAUDE_CONFIG_DIR;
    else process.env.CLAUDE_CONFIG_DIR = before;
  });
}

// Whether claude is installed: whether it starts, as it does here only to say its version.
function claudeIsInstalled() {
  const child = ClaudeCommand.spawn(['--version']);
  return new Promise<boolean>((resolve) => {
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code !== 'ENOENT'));
    child.on('close', () => resolve(true));
  });
}

// The skills in the plugin in folder, each by the name claude gives it: the plugin's
// name, then the skill's folder.
function pluginSkills(folder: string) {
  // The plugin's manifest, which the test only reads.
  const { name } = JSON.parse(fs.readFileSync(path.join(folder, '.claude-plugin', 'plugin.json'), 'utf8')) as { name: string };
  return AppPlugin.skillFolders(folder).map((skill) => `${name}:${path.basename(skill)}`);
}

// Starts claude as the app starts a chat's (see TabClaude in claude-input's lib/), with
// args, in cwd, and resolves with the commands it has loaded, skills among them, which it
// gives without calling the model; then ends it. Rejects where claude can't start, or
// doesn't say in time.
async function loadedCommands(args: string[], cwd: string) {
  const child = ClaudeCommand.spawn(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', ...args], { cwd });
  const exited = new Promise((resolve) => child.on('close', resolve));
  child.stdin.on('error', () => {});
  await new Promise<void>((resolve, reject) => {
    child.on('error', reject);
    child.on('spawn', () => resolve());
  });

  let timer: NodeJS.Timeout | undefined;
  const answer = new Promise<Command[]>((resolve, reject) => {
    timer = setTimeout(() => reject(new Error("claude didn't say which commands it loaded")), ANSWER_MS);
    child.on('close', () => reject(new Error('claude exited before it said which commands it loaded')));
    let partial = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      const lines = (partial + chunk).split('\n');
      partial = lines.pop() ?? '';
      for (const line of lines) {
        let message: Message;
        try {
          // A line of JSON from claude, which the test only reads.
          message = JSON.parse(line) as Message;
        } catch {
          continue;
        }
        if (message.type !== 'control_response' || message.response?.request_id !== 'commands') continue;
        resolve(message.response.response?.commands ?? []);
      }
    });
  });
  child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: 'commands', request: { subtype: 'initialize' } })}\n`);
  try {
    return await answer;
  } finally {
    // Ended before the test's folders are deleted, as Windows won't delete a folder
    // claude still works in.
    clearTimeout(timer);
    child.kill();
    await exited;
  }
}

test("run from source, the plugin is in the app's folder", () => {
  // Given
  const app = path.resolve('floqix', 'ui');

  // When
  const folder = AppPlugin.folder(app);

  // Then
  assert.equal(folder, path.join(app, 'plugin'));
});

test('packed into an installer, the plugin is beside the archive the app runs from', () => {
  // Given
  const resources = path.resolve('Floqix', 'resources');

  // When
  const folder = AppPlugin.folder(path.join(resources, 'app.asar'));

  // Then
  assert.equal(folder, path.join(resources, 'plugin'));
});

test("claude starts with the plugin when it's there, and without it when it isn't", (t) => {
  // Given
  const root = tempFolder(t);
  const plugin = path.join(root, 'plugin');
  fs.mkdirSync(plugin);
  const folders = [plugin, path.join(root, 'gone')];

  // When
  const args = folders.map(AppPlugin.args);

  // Then
  assert.deepEqual(args, [['--plugin-dir', plugin], []]);
});

test("a plugin's skills are the folders in its skills folder that have a SKILL.md, A to Z", (t) => {
  // Given
  const plugin = tempFolder(t);
  const skills = path.join(plugin, 'skills');
  makeSkill(path.join(skills, 'worktrees'));
  makeSkill(path.join(skills, 'file-links'));
  fs.mkdirSync(path.join(skills, 'notes'));
  fs.writeFileSync(path.join(skills, 'README.md'), 'Not a skill.\n');

  // When
  const folders = AppPlugin.skillFolders(plugin);

  // Then
  assert.deepEqual(folders, [path.join(skills, 'file-links'), path.join(skills, 'worktrees')]);
});

test('a plugin without a skills folder has no skills', (t) => {
  // Given
  const plugin = tempFolder(t);

  // When
  const folders = AppPlugin.skillFolders(plugin);

  // Then
  assert.deepEqual(folders, []);
});

test("a plugin's files are each by its path in the folder, with slashes, without its notes", (t) => {
  // Given
  const plugin = tempFolder(t);
  fs.mkdirSync(path.join(plugin, 'skills', 'hello'), { recursive: true });
  fs.writeFileSync(path.join(plugin, 'CLAUDE.md'), 'Notes for those who work on it.\n');
  fs.writeFileSync(path.join(plugin, 'plugin.json'), '{}\n');
  fs.writeFileSync(path.join(plugin, 'skills', 'hello', 'SKILL.md'), 'Say hi.\n');

  // When
  const files = AppPlugin.files(plugin);

  // Then
  assert.deepEqual(files, { 'plugin.json': '{}\n', 'skills/hello/SKILL.md': 'Say hi.\n' });
});

test("a plugin that isn't there has no files, so claude on a host starts without it", (t) => {
  // Given
  const gone = path.join(tempFolder(t), 'gone');

  // When
  const files = AppPlugin.files(gone);

  // Then
  assert.equal(files, undefined);
});

test("the plugin's name is the one its manifest gives it", () => {
  // Given
  const manifest = path.join(AppPlugin.folder(APP), '.claude-plugin', 'plugin.json');

  // When
  // The plugin's manifest, which the test only reads.
  const { name } = JSON.parse(fs.readFileSync(manifest, 'utf8')) as { name: string };

  // Then
  assert.equal(name, AppPlugin.NAME);
});

test("the app's plugin has a skill", () => {
  // Given
  const folder = AppPlugin.folder(APP);

  // When
  const skills = pluginSkills(folder);

  // Then
  assert.ok(skills.length > 0);
});

test("claude loads every skill in the app's plugin, each named after the plugin and its folder", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const folder = AppPlugin.folder(APP);
  const skills = pluginSkills(folder);
  const cwd = tempFolder(t);

  // When
  const loaded = await loadedCommands(AppPlugin.args(folder), cwd);

  // Then
  assert.deepEqual(
    skills.filter((skill) => loaded.some((command) => command.name === skill)),
    skills,
  );
});

test("claude takes each skill in the app's plugin by its folder's name alone too, as the text box's menu lists it", { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const folder = AppPlugin.folder(APP);
  const skills = pluginSkills(folder);
  const cwd = tempFolder(t);
  ownClaudeSettings(t);

  // When
  const loaded = await loadedCommands(AppPlugin.args(folder), cwd);

  // Then
  assert.deepEqual(
    skills.map((skill) => loaded.find((command) => command.name === skill)?.aliases),
    AppPlugin.skillFolders(folder).map((skill) => [path.basename(skill)]),
  );
});
