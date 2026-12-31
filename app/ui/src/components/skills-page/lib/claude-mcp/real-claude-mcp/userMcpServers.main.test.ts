// Tests for the MCP servers you've added to Claude Code for every folder (userMcpServers.main.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../../../../../../host/src/test-helpers/tempFolder.ts';
import { UserMcpServers } from './userMcpServers.main.ts';

// Claude Code's file, holding text, in a folder of the test's own.
function fileOf(text: string) {
  const file = path.join(TempFolder.make(), '.claude.json');
  fs.writeFileSync(file, text);
  return file;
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
