// Tests for the stand-in for claude's MCP servers (mockMcpServers.main.ts), as they're
// removed and put back.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { McpServer } from '../../../lib/bridge.ts';
import { McpServers } from './mcpServers.main.ts';
import { MockMcpServers } from './mockMcpServers.main.ts';

// The stand-in's server named name, as the page lists it.
function listed(mock: MockMcpServers, name: string): McpServer {
  const answer = mock.answer();
  const server = McpServers.fromReport(answer.kind === 'answered' ? answer.servers : []).find((each) => each.name === name);
  if (!server) throw new Error(`The stand-in has no server named ${name}.`);
  return server;
}

// The names of the servers the stand-in answers it has.
function names(mock: MockMcpServers) {
  const answer = mock.answer();
  return McpServers.fromReport(answer.kind === 'answered' ? answer.servers : []).map((server) => server.name);
}

test("a server removed from the stand-in's settings is gone from its answer, and not listed as removed", () => {
  // Given
  const mock = new MockMcpServers();

  // When
  mock.remove(listed(mock, 'github'));

  // Then
  assert.deepEqual({ names: names(mock), removed: mock.removed() }, { names: ['claude.ai Linear', 'notes-db', 'sentry'], removed: [] });
});

test('a connector removed from the stand-in is listed as removed, to put back', () => {
  // Given
  const mock = new MockMcpServers();

  // When
  mock.remove(listed(mock, 'claude.ai Linear'));

  // Then
  assert.deepEqual({ names: names(mock), removed: mock.removed() }, { names: ['github', 'notes-db', 'sentry'], removed: ['claude.ai Linear'] });
});

test('a connector put back is in the answer again', () => {
  // Given
  const mock = new MockMcpServers();
  mock.remove(listed(mock, 'claude.ai Linear'));

  // When
  mock.putBack('claude.ai Linear');

  // Then
  assert.deepEqual(names(mock), ['claude.ai Linear', 'github', 'notes-db', 'sentry']);
});
