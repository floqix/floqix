// Tests for what a plugin's folder says it gives Claude (pluginFolder.main.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { type TestContext, test } from 'node:test';
import type { PluginFolderFiles } from './interfaces/PluginFolderFiles.main.ts';
import { PluginFolder } from './pluginFolder.main.ts';

// A plugin's folder with the files given, each by its path in the folder and what's in
// it, removed after the test.
function pluginFolder(t: TestContext, files: PluginFolderFiles) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'plugin-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
    fs.writeFileSync(path.join(folder, file), text);
  }
  return folder;
}

test('a plugin gives its skills, commands, subagents, hooks and MCP servers, each A to Z', (t) => {
  // Given
  const folder = pluginFolder(t, {
    'skills/write-tests/SKILL.md': '',
    'skills/notes/README.md': '',
    'commands/review.md': '',
    'commands/deploy.md': '',
    'commands/notes.txt': '',
    'agents/reviewer.md': '',
    'hooks/hooks.json': '{}',
    '.mcp.json': JSON.stringify({ mcpServers: { linear: {} } }),
    '.claude-plugin/plugin.json': JSON.stringify({ mcpServers: { sentry: {} } }),
  });

  // When
  const contents = PluginFolder.contents(folder, ['github']);

  // Then
  const expected = { skills: ['write-tests'], commands: ['deploy', 'review'], agents: ['reviewer'], mcpServers: ['github', 'linear', 'sentry'], hooks: true };
  assert.deepEqual(contents, expected);
});

test('a folder that is not there gives nothing', () => {
  // Given
  const folder = path.join(os.tmpdir(), 'no-such-plugin-folder');

  // When
  const contents = PluginFolder.contents(folder, []);

  // Then
  assert.deepEqual(contents, { skills: [], commands: [], agents: [], mcpServers: [], hooks: false });
});
