// Tests for removing an MCP server from Claude Code and putting one back
// (mcpServerRemoval.main.ts), each with a settings file of its own, in a temporary folder.
// Taking one out of Claude Code's settings runs claude, which claudeMcpRemove's tests try.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import type { McpServer } from '../../../../../../lib/bridge.ts';
import { DeniedMcpServers } from './deniedMcpServers.main.ts';
import { McpServerRemoval } from './mcpServerRemoval.main.ts';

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

test('a claude.ai connector is removed by blocking it in your settings', async (t) => {
  // Given
  const file = settingsFile(t);

  // When
  await McpServerRemoval.remove(GMAIL, file);

  // Then
  assert.deepEqual(DeniedMcpServers.names(file), ['claude.ai Gmail']);
});

test('a connector put back is blocked no more', async (t) => {
  // Given
  const file = settingsFile(t);
  await McpServerRemoval.remove(GMAIL, file);

  // When
  McpServerRemoval.putBack(GMAIL.name, file);

  // Then
  assert.deepEqual(McpServerRemoval.removed(file), []);
});

test('the MCP server that comes with Floqix is never removed, saying why', async (t) => {
  // Given
  const file = settingsFile(t);
  const floqix: McpServer = { name: 'floqix', status: 'connected', scope: 'system', place: 'Comes with Floqix', transport: 'app', runs: '', tools: [] };

  // When
  const change = await McpServerRemoval.remove(floqix, file);

  // Then
  assert.deepEqual(change, { problem: "It comes with Floqix, so it can't be removed." });
});

test("a server outside Claude Code's settings by the name of Floqix's own isn't blocked, as that would block Floqix's too", async (t) => {
  // Given
  const file = settingsFile(t);
  const namesake: McpServer = { name: 'floqix', status: 'connected', scope: 'plugin', place: 'A plugin', transport: 'stdio', runs: 'floqix-mcp', tools: [] };

  // When
  await McpServerRemoval.remove(namesake, file);

  // Then
  assert.deepEqual(McpServerRemoval.removed(file), []);
});

test("a connector can't be removed while your settings can't be read, which says why", async (t) => {
  // Given
  const file = settingsFile(t);
  fs.writeFileSync(file, '[1, 2]');

  // When
  const change = await McpServerRemoval.remove(GMAIL, file);

  // Then
  assert.match(change.problem ?? '', /aren't the JSON object Claude Code reads/);
});
