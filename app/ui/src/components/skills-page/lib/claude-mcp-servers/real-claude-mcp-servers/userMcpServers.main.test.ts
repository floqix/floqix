// Tests for the MCP servers you've added to Claude Code for every folder
// (userMcpServers.main.ts). Those that run claude give it a folder of its own for its settings
// (CLAUDE_CONFIG_DIR), so they never touch yours, and skip themselves where claude isn't
// installed. Nothing they ask goes to the model.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { TempFolder } from '../../../../../../../host/src/test-helpers/tempFolder.ts';
import { TestClaudeProcess } from '../../../../../lib/claude-client/testClaudeProcess.main.ts';
import { ClaudeCommand } from '../../../../../lib/claude-command/claudeCommand.main.ts';
import { UserMcpServers } from './userMcpServers.main.ts';

const TIMEOUT = 60_000;

// Claude Code's file, holding text, in a folder of the test's own.
function fileOf(text: string) {
  const file = path.join(TempFolder.make(), '.claude.json');
  fs.writeFileSync(file, text);
  return file;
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
async function addServer(name: string, cwd: string) {
  const outcome = await ClaudeCommand.run(['mcp', 'add', '--scope', 'user', name, '--', 'node', 'tools/notes.js'], TIMEOUT, cwd);
  if (outcome.code !== 0) throw new Error(`claude mcp add didn't work: ${JSON.stringify(outcome)}`);
}

test('the servers are those Claude Code has for every folder, each with all of its config', () => {
  // Given
  const github = { type: 'http', url: 'https://example.com/mcp', headers: { Authorization: 'Bearer t0ken' } };
  const notes = { type: 'stdio', command: 'notes', args: ['--stdio'], env: { NOTES_TOKEN: 't0ken' } };
  const file = fileOf(JSON.stringify({ numStartups: 3, mcpServers: { github, notes }, projects: { '/projects/garden': { mcpServers: { weather: { command: 'weather' } } } } }));

  // When
  const servers = UserMcpServers.read(file);

  // Then
  assert.deepEqual(servers, [
    { name: 'github', config: github },
    { name: 'notes', config: notes },
  ]);
});

test("there are none when Claude Code's file has none, can't be read or isn't there", () => {
  // Given
  const files = [fileOf('{}'), fileOf('{"mcpServers":null}'), fileOf('{"mcpServers":'), path.join(TempFolder.make(), '.claude.json')];

  // When
  const servers = files.flatMap((file) => UserMcpServers.read(file));

  // Then
  assert.deepEqual(servers, []);
});

test("Claude Code's file is in your home folder, or in the folder CLAUDE_CONFIG_DIR names", () => {
  // Given
  const [home, elsewhere] = [path.resolve('home-of-test'), path.resolve('elsewhere')];

  // When
  const files = [UserMcpServers.file({}, home), UserMcpServers.file({ CLAUDE_CONFIG_DIR: elsewhere }, home)];

  // Then
  assert.deepEqual(files, [path.join(home, '.claude.json'), path.join(elsewhere, '.claude.json')]);
});

test('claude is asked to remove the server from the settings by its name, after --, so a name starting with a dash is a name', () => {
  // Given
  const name = '-notes';

  // When
  const args = UserMcpServers.removeArgs(name);

  // Then
  assert.deepEqual(args, ['mcp', 'remove', '--scope', 'user', '--', '-notes']);
});

test('a server in your user settings is taken out of them', { timeout: TIMEOUT }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const folder = ownClaudeSettings(t);
  await addServer('notes', folder);

  // When
  const change = await UserMcpServers.remove('notes', folder);

  // Then
  assert.deepEqual(change, {});
});

test("a server that isn't in the settings isn't removed, and claude says so", { timeout: TIMEOUT }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const folder = ownClaudeSettings(t);

  // When
  const change = await UserMcpServers.remove('notes', folder);

  // Then
  assert.match(change.problem ?? '', /No MCP server named "notes"/);
});
