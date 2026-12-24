// Tests for what the app copies to a Linux host and runs there (hostFiles.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { HostFiles } from './hostFiles.main.ts';

// A host folder of the test's own, with Windows' line endings, as a checkout there has them,
// and changed in place of what's in it by files, removed once the test is over.
function hostFolder(t: TestContext, files: Record<string, string> = {}) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-host-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const all = {
    'package.json': '{}\r\n',
    'CLAUDE.md': 'Notes\r\n',
    'linux/setup.sh': 'set -eu\r\n',
    'linux/node.sh': 'echo "$version"\r\n',
    'linux/server.sh': 'cat\r\n',
    'src/main.ts': 'serve();\r\n',
    'src/main.test.ts': 'test();\r\n',
    'src/server/server.ts': 'listen();\r\n',
    ...files,
  };
  for (const [name, text] of Object.entries(all)) {
    fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
    fs.writeFileSync(path.join(folder, name), text);
  }
  return folder;
}

test('a script goes after what every script starts with, and its variables, with the line endings Linux has', (t) => {
  // Given
  const files = new HostFiles(hostFolder(t));

  // When
  const script = files.script('node', { version: '24.24.0', arch: 'x64' });

  // Then
  assert.deepEqual(script, { name: 'node', command: `set -eu\n\nversion='24.24.0'\narch='x64'\necho "$version"\n`, input: '' });
});

test("the host server goes with all it's made of, and none of its tests or notes", (t) => {
  // Given
  const files = new HostFiles(hostFolder(t));

  // When
  const { input } = files.serverScript();

  // Then
  const expected = {
    'package.json': '{}\n',
    'linux/node.sh': 'echo "$version"\n',
    'linux/server.sh': 'cat\n',
    'linux/setup.sh': 'set -eu\n',
    'src/main.ts': 'serve();\n',
    'src/server/server.ts': 'listen();\n',
  };
  assert.deepEqual(JSON.parse(input), expected);
});

test("the host server's build changes when one of its files does", (t) => {
  // Given
  const before = new HostFiles(hostFolder(t));
  const after = new HostFiles(hostFolder(t, { 'src/server/server.ts': 'listenAgain();\r\n' }));

  // When
  const commands = [before, after].map((files) => files.serverScript().command);

  // Then
  assert.notEqual(commands[0], commands[1]);
});

test("the host folder is beside the app's own, and has the host server's program in it", () => {
  // Given
  const appFolder = path.join(fileURLToPath(import.meta.url).split(`${path.sep}ui${path.sep}`)[0] ?? '', 'ui');

  // When
  const folder = HostFiles.folderOf(appFolder);

  // Then
  assert.ok(fs.existsSync(path.join(folder, 'src', 'main.ts')));
});
