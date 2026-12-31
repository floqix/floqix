// Tests for the MCP servers that come with the app, as the Skills page lists them
// (systemMcpServers.main.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SystemMcpServers } from './systemMcpServers.main.ts';

test('the app comes with one MCP server, floqix, whose tools report what Claude made, list the sessions, read one and ask for access to more, and list the tasks, read one, set its status, create one, change one and delete some', () => {
  // Given
  // The servers the app starts every chat's claude with.

  // When
  const servers = SystemMcpServers.list();

  // Then
  assert.deepEqual(
    servers.map((server) => ({ name: server.name, scope: server.scope, tools: server.tools.map((tool) => tool.name) })),
    [{ name: 'floqix', scope: 'system', tools: ['report_artifact', 'list_sessions', 'read_session', 'request_access', 'list_tasks', 'get_task', 'set_task_status', 'create_task', 'update_task', 'delete_tasks'] }],
  );
});
