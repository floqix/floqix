// Tests for how claude reaches an MCP server, in words (mcpServerConfig.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ClaudeMcpServer } from './claude-client/interfaces/ClaudeMcpServer.main.ts';
import { McpServerConfig } from './mcpServerConfig.main.ts';

test('a server claude starts runs its command, with what has a space in it in quotes', () => {
  // Given
  const config = { type: 'stdio', command: 'node', args: ['C:/My Tools/inventory.mjs', '--shop', 'north'] };

  // When
  const runs = McpServerConfig.runs(config);

  // Then
  assert.equal(runs, 'node "C:/My Tools/inventory.mjs" --shop north');
});

test('a server claude reaches over the web runs at its URL', () => {
  // Given
  const config = { type: 'http', url: 'https://designs.example.com/mcp' };

  // When
  const runs = McpServerConfig.runs(config);

  // Then
  assert.equal(runs, 'https://designs.example.com/mcp');
});

test('a server whose config claude leaves out runs nothing the app can name', () => {
  // Given
  const server: ClaudeMcpServer = { name: 'designs', status: 'connected' };

  // When
  const runs = McpServerConfig.runs(server.config);

  // Then
  assert.equal(runs, '');
});
