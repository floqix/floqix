// Tests for the MCP servers that come with the app, as the Skills page lists them
// (systemMcpServers.main.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SystemMcpServers } from './systemMcpServers.main.ts';

test('the app comes with one MCP server, floqix, whose tool reports what Claude made', () => {
  // Given
  // The servers the app starts every chat's claude with.

  // When
  const servers = SystemMcpServers.list();

  // Then
  assert.deepEqual(
    servers.map((server) => ({ name: server.name, scope: server.scope, tools: server.tools.map((tool) => tool.name) })),
    [{ name: 'floqix', scope: 'system', tools: ['report_artifact'] }],
  );
});
