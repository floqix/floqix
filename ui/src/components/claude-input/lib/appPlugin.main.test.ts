// Tests for where the app's own plugin is, which every chat's claude starts with
// (appPlugin.main.ts), and for what claude loads from it. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ClaudeCommand } from '../claudeCommand.main.ts';
import { AppPlugin } from './appPlugin.main.ts';

// The app's folder, which the app runs from when it's run from source.
const APP = path.resolve(import.meta.dirname, '..', '..', '..', '..');

// How long claude has to say which commands it loaded, as it reads its settings, its
// skills and its plugins first.
const ANSWER_MS = 45_000;

// What the test reads of a line claude prints: its answer to initialize, with the
// commands it loaded, skills among them.
type Message = {
  type?: string;
  response?: { request_id?: string; response?: { commands?: { name?: string }[] } };
};

// A folder for one test, deleted after it, with a space in its name, as the app's folder
// can have one.
function tempFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'app plugin '));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

// Starts claude as the app starts a chat's (see launchClaude in ClaudeInput.main.ts), with
// args, in cwd, and resolves with the names of the commands it has loaded, skills among
// them, which it gives without calling the model; then ends it. Resolves with undefined
// where claude isn't installed.
async function loadedCommands(args: string[], cwd: string) {
  const child = ClaudeCommand.spawn(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', ...args], { cwd });
  const exited = new Promise((resolve) => child.on('close', resolve));
  child.stdin.on('error', () => {});
  const missing = await new Promise<boolean>((resolve) => {
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code === 'ENOENT'));
    child.on('spawn', () => resolve(false));
  });
  if (missing) return undefined;

  let timer: NodeJS.Timeout | undefined;
  const answer = new Promise<string[]>((resolve, reject) => {
    timer = setTimeout(() => reject(new Error("claude didn't say which commands it loaded")), ANSWER_MS);
    child.on('close', () => reject(new Error('claude ended before it said which commands it loaded')));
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
        resolve((message.response.response?.commands ?? []).flatMap((command) => command.name ?? []));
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
  const app = path.resolve('floqix', 'ui');
  assert.equal(AppPlugin.folder(app), path.join(app, 'plugin'));
});

test('packed into an installer, the plugin is beside the archive the app runs from', () => {
  const resources = path.resolve('Floqix', 'resources');
  assert.equal(AppPlugin.folder(path.join(resources, 'app.asar')), path.join(resources, 'plugin'));
});

test("claude starts with the plugin when it's there, and without it when it isn't", (t) => {
  const root = tempFolder(t);
  const plugin = path.join(root, 'plugin');
  fs.mkdirSync(plugin);

  assert.deepEqual(AppPlugin.args(plugin), ['--plugin-dir', plugin]);
  assert.deepEqual(AppPlugin.args(path.join(root, 'gone')), []);
});

test("claude loads every skill in the app's plugin, each named after the plugin and its folder", { timeout: 90_000 }, async (t) => {
  const folder = AppPlugin.folder(APP);
  // The plugin's manifest, which the test only reads.
  const { name } = JSON.parse(fs.readFileSync(path.join(folder, '.claude-plugin', 'plugin.json'), 'utf8')) as { name: string };
  const skills = fs
    .readdirSync(path.join(folder, 'skills'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => `${name}:${entry.name}`);
  assert.ok(skills.length > 0, 'the plugin has a skill');

  const loaded = await loadedCommands(AppPlugin.args(folder), tempFolder(t));
  if (!loaded) {
    t.skip('claude is not installed');
    return;
  }
  for (const skill of skills) assert.ok(loaded.includes(skill), `claude loaded ${skill}`);
});
