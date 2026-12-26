// Tests for taking an MCP server out of Claude Code's settings with claude mcp remove
// (claudeMcpRemove.main.ts). Those that run claude give it a folder of its own for its
// settings (CLAUDE_CONFIG_DIR), so they never touch yours, and skip themselves where
// claude isn't installed. Nothing they ask goes to the model.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ClaudeCommand } from '../../../../../../lib/claudeCommand.main.ts';
import { ClaudeMcpRemove } from './claudeMcpRemove.main.ts';

const TIMEOUT = 60_000;

// Whether claude isn't installed, as starting it says.
function claudeIsMissing() {
  return new Promise<boolean>((resolve) => {
    const child = ClaudeCommand.spawn(['--version']);
    child.stdout.resume();
    child.stderr.resume();
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code === 'ENOENT'));
    child.on('close', () => resolve(false));
  });
}

// Has claude keep its settings in a temporary folder of the test's own until the test
// ends, and gives that folder.
function ownClaudeSettings(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-test-'));
  const before = process.env.CLAUDE_CONFIG_DIR;
  process.env.CLAUDE_CONFIG_DIR = folder;
  t.after(() => {
    if (before === undefined) delete process.env.CLAUDE_CONFIG_DIR;
    else process.env.CLAUDE_CONFIG_DIR = before;
    fs.rmSync(folder, { recursive: true, force: true });
  });
  return folder;
}

// Adds a server named name to claude's user settings, as claude mcp add does, once it has.
function addServer(name: string, cwd: string) {
  return new Promise<void>((resolve, reject) => {
    const child = ClaudeCommand.spawn(['mcp', 'add', '--scope', 'user', name, '--', 'node', 'tools/notes.js'], { cwd });
    child.stdout.resume();
    child.stderr.resume();
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`claude mcp add exited with code ${String(code)}`))));
  });
}

test('claude is asked to remove the server from the settings by its name, after --, so a name starting with a dash is a name', () => {
  // Given
  const name = '-notes';

  // When
  const args = ClaudeMcpRemove.args(name, 'local');

  // Then
  assert.deepEqual(args, ['mcp', 'remove', '--scope', 'local', '--', '-notes']);
});

test('a server in your user settings is taken out of them', { timeout: TIMEOUT }, async (t) => {
  // Given
  if (await claudeIsMissing()) {
    t.skip('claude is not installed');
    return;
  }
  const folder = ownClaudeSettings(t);
  await addServer('notes', folder);

  // When
  const change = await ClaudeMcpRemove.run('notes', 'user', folder);

  // Then
  assert.deepEqual(change, {});
});

test("a server that isn't in the settings isn't removed, and claude says so", { timeout: TIMEOUT }, async (t) => {
  // Given
  if (await claudeIsMissing()) {
    t.skip('claude is not installed');
    return;
  }
  const folder = ownClaudeSettings(t);

  // When
  const change = await ClaudeMcpRemove.run('notes', 'user', folder);

  // Then
  assert.match(change.problem ?? '', /No MCP server named "notes"/);
});
