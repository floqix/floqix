// Tests for the plugins the Skills page lists, from what claude plugin list --json prints
// (installedPlugins.main.ts). Each entry is as claude prints one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { type TestContext, test } from 'node:test';
import type { PluginContents } from '../../../../lib/bridge.ts';
import { InstalledPlugins } from './installedPlugins.main.ts';

const NOTHING: PluginContents = { skills: [], commands: [], agents: [], mcpServers: [], hooks: false };

// Your home folder, and Claude Code's own folder in it, where what's there doesn't matter.
const HOME = path.join(os.tmpdir(), 'home');
const CONFIG = path.join(HOME, '.claude');

// What a plugin gives Claude, for tests where that doesn't matter.
function nothing() {
  return NOTHING;
}

// A plugin's folder, with the manifest given, removed after the test.
function pluginFolder(t: TestContext, manifest: object) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'plugin-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  fs.mkdirSync(path.join(folder, '.claude-plugin'));
  fs.writeFileSync(path.join(folder, '.claude-plugin', 'plugin.json'), JSON.stringify(manifest));
  return folder;
}

// What claude ending with code 0, having printed list, comes to.
function listed(list: unknown) {
  return { stdout: JSON.stringify(list), said: '', code: 0 };
}

test("a plugin from a marketplace takes its name, what it's for and its author from its manifest, and has its folder", (t) => {
  // Given
  const folder = pluginFolder(t, { name: 'code-review', description: 'Reviews pull requests', author: { name: 'Anthropic' } });
  const list = [{ id: 'code-review@claude-plugins-official', version: '1.0.1', scope: 'user', enabled: true, installPath: folder }];

  // When
  const check = InstalledPlugins.checked(listed(list), CONFIG, nothing);

  // Then
  const expected = {
    plugins: [
      {
        id: 'code-review@claude-plugins-official',
        name: 'code-review',
        description: 'Reviews pull requests',
        version: '1.0.1',
        author: 'Anthropic',
        marketplace: 'claude-plugins-official',
        builtIn: false,
        enabled: true,
        scope: 'user',
        place: 'claude-plugins-official',
        locked: false,
        folder,
        contents: NOTHING,
      },
    ],
  };
  assert.deepEqual(check, expected);
});

test("a plugin built into Claude Code takes its name and what it's for from the list, with no version", () => {
  // Given
  const list = [{ id: 'cc-plugin-verbs@builtin', version: 'unknown', scope: 'user', enabled: false, displayName: 'Spinner verbs', summary: 'The words beside the spinner' }];

  // When
  const check = InstalledPlugins.checked(listed(list), CONFIG, nothing);

  // Then
  const expected = {
    plugins: [
      {
        id: 'cc-plugin-verbs@builtin',
        name: 'Spinner verbs',
        description: 'The words beside the spinner',
        marketplace: 'builtin',
        builtIn: true,
        enabled: false,
        scope: 'user',
        place: 'Built into Claude Code',
        locked: false,
        contents: NOTHING,
      },
    ],
  };
  assert.deepEqual(check, expected);
});

test('a plugin your organization locks, or its managed settings install, is locked', () => {
  // Given
  const list = [
    { id: 'a@builtin', scope: 'managed', enabled: true, lock: 'on' },
    { id: 'b@builtin', scope: 'user', enabled: true, lock: 'on' },
    { id: 'c@builtin', scope: 'user', enabled: true },
  ];

  // When
  const check = InstalledPlugins.checked(listed(list), CONFIG, nothing);

  // Then
  assert.deepEqual(
    check.plugins?.map((plugin) => plugin.locked),
    [true, true, false],
  );
});

test('the plugins are A to Z by name, leaving out an entry with no ID', () => {
  // Given
  const list = [{ id: 'zebra@m' }, { version: '1.0.0' }, { id: 'apple@m' }];

  // When
  const check = InstalledPlugins.checked(listed(list), CONFIG, nothing);

  // Then
  assert.deepEqual(
    check.plugins?.map((plugin) => plugin.name),
    ['apple', 'zebra'],
  );
});

test('a plugin installed for a single folder is left out, whether a project or your home folder', () => {
  // Given
  const list = [
    { id: 'everywhere@m', scope: 'user', enabled: true },
    { id: 'shared@m', scope: 'project', enabled: false, projectPath: path.join(HOME, 'garden') },
    { id: 'yours@m', scope: 'local', enabled: false, projectPath: path.join(HOME, 'garden') },
    { id: 'at-home@m', scope: 'local', enabled: true, projectPath: HOME },
  ];

  // When
  const check = InstalledPlugins.checked(listed(list), CONFIG, nothing);

  // Then
  assert.deepEqual(
    check.plugins?.map((plugin) => plugin.id),
    ['everywhere@m'],
  );
});

test("a plugin of the project in your home folder is listed, as that project's settings are your own, however the folder is reached", (t) => {
  // Given
  const real = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'home-')));
  t.after(() => fs.rmSync(real, { recursive: true, force: true }));
  fs.mkdirSync(path.join(real, '.claude'));
  const link = `${real}-link`;
  fs.symlinkSync(real, link, 'junction');
  t.after(() => fs.rmSync(link));
  const list = [{ id: 'yours@m', scope: 'project', enabled: true, projectPath: real }];

  // When
  const checks = [real, link].map((home) => InstalledPlugins.checked(listed(list), path.join(home, '.claude'), nothing));

  // Then
  assert.deepEqual(
    checks.map((check) => check.plugins?.map((plugin) => plugin.id)),
    [['yours@m'], ['yours@m']],
  );
});

test("a plugin claude couldn't load keeps claude's reasons, and one it could has none", () => {
  // Given
  const list = [
    { id: 'broken@m', enabled: true, errors: ['Manifest parse error: JSON Parse error: Unexpected EOF', ' ', 7] },
    { id: 'fine@m', enabled: true, errors: [] },
    { id: 'whole@m', enabled: true },
  ];

  // When
  const check = InstalledPlugins.checked(listed(list), CONFIG, nothing);

  // Then
  assert.deepEqual(
    check.plugins?.map((plugin) => plugin.loadErrors),
    [['Manifest parse error: JSON Parse error: Unexpected EOF'], undefined, undefined],
  );
});

test("what a plugin gives Claude is asked for with its ID, the MCP servers claude names for it and its folder", () => {
  // Given
  const list = [{ id: 'github@m', installPath: '/nowhere', mcpServers: { github: { type: 'http' } } }];
  const asked: unknown[] = [];

  // When
  InstalledPlugins.checked(listed(list), CONFIG, (...args) => {
    asked.push(args);
    return NOTHING;
  });

  // Then
  assert.deepEqual(asked, [['github@m', ['github'], '/nowhere']]);
});

test("claude that isn't installed says so", () => {
  // Given
  const error: NodeJS.ErrnoException = Object.assign(new Error('spawn claude ENOENT'), { code: 'ENOENT' });

  // When
  const check = InstalledPlugins.checked({ stdout: '', said: '', error }, CONFIG, nothing);

  // Then
  assert.deepEqual(check, { problem: "Claude Code isn't installed, so Floqix can't ask it for its plugins." });
});

test('a list that is not JSON says it made no sense', () => {
  // Given
  const outcome = { stdout: 'Installed plugins:', said: 'Installed plugins:', code: 0 };

  // When
  const check = InstalledPlugins.checked(outcome, CONFIG, nothing);

  // Then
  assert.deepEqual(check, { problem: "Claude Code's list of its plugins didn't make sense to Floqix." });
});

test('claude that fails says what it said', () => {
  // Given
  const outcome = { stdout: '', said: 'Settings are broken\n', code: 1 };

  // When
  const check = InstalledPlugins.checked(outcome, CONFIG, nothing);

  // Then
  assert.deepEqual(check, { problem: "Claude Code couldn't say which plugins it has: Settings are broken" });
});
