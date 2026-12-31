// Tests for removing an MCP server from Claude Code and putting one back
// (realClaudeMcpServers.main.ts), each with a settings file of its own, in a temporary folder.
// Taking one out of Claude Code's settings runs claude, which userMcpServers.main.ts's tests try.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import type { McpServer } from '../../../../../lib/bridge.ts';
import { DeniedMcpServers } from './denied-mcp-servers/deniedMcpServers.main.ts';
import { RealClaudeMcpServers } from './realClaudeMcpServers.main.ts';

// A connector on a claude.ai account, as the Skills page lists it.
const GMAIL: McpServer = {
  name: 'claude.ai Gmail',
  status: 'needs-sign-in',
  scope: 'claude.ai',
  place: 'claude.ai',
  transport: 'claude.ai',
  runs: 'https://gmailmcp.googleapis.com/mcp/v1',
  tools: [],
};

// A settings file in a temporary folder of the test's own, not there yet.
function settingsFile(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return path.join(folder, 'settings.json');
}

// The MCP servers of the claude that's installed, with those that the settings in file block.
function serversWith(file: string) {
  return new RealClaudeMcpServers(new DeniedMcpServers(file));
}

test('a claude.ai connector is removed by blocking it in your settings', async (t) => {
  // Given
  const file = settingsFile(t);

  // When
  await serversWith(file).remove(GMAIL);

  // Then
  assert.deepEqual(new DeniedMcpServers(file).names(), ['claude.ai Gmail']);
});

test('a connector put back is blocked no more', async (t) => {
  // Given
  const servers = serversWith(settingsFile(t));
  await servers.remove(GMAIL);

  // When
  servers.putBack(GMAIL.name);

  // Then
  assert.deepEqual(servers.removed(), []);
});

test('the MCP server that comes with Floqix is never removed, saying why', async (t) => {
  // Given
  const servers = serversWith(settingsFile(t));
  const floqix: McpServer = { name: 'floqix', status: 'connected', scope: 'system', place: 'Comes with Floqix', transport: 'app', runs: '', tools: [] };

  // When
  const change = await servers.remove(floqix);

  // Then
  assert.deepEqual(change, { problem: "It comes with Floqix, so it can't be removed." });
});

test("a server outside Claude Code's settings by the name of Floqix's own isn't blocked, as that would block Floqix's too", async (t) => {
  // Given
  const servers = serversWith(settingsFile(t));
  const namesake: McpServer = { name: 'floqix', status: 'connected', scope: 'plugin', place: 'A plugin', transport: 'stdio', runs: 'floqix-mcp', tools: [] };

  // When
  await servers.remove(namesake);

  // Then
  assert.deepEqual(servers.removed(), []);
});

test("a connector can't be removed while your settings can't be read, which says why", async (t) => {
  // Given
  const file = settingsFile(t);
  fs.writeFileSync(file, '[1, 2]');

  // When
  const change = await serversWith(file).remove(GMAIL);

  // Then
  assert.match(change.problem ?? '', /aren't the JSON object Claude Code reads/);
});
