// Tests for the mock claude's MCP servers (mockClaudeMcp.main.ts), as they're
// removed and put back.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { McpServer } from '../../../../lib/bridge.ts';
import { MockClaudeMcp } from './mockClaudeMcp.main.ts';

// The servers the mock answers it has, as the page lists them.
async function servers(mock: MockClaudeMcp): Promise<McpServer[]> {
  return (await mock.check()).servers ?? [];
}

// The mock's server named name, as the page lists it.
async function listed(mock: MockClaudeMcp, name: string) {
  const server = (await servers(mock)).find((each) => each.name === name);
  if (!server) throw new Error(`The mock has no server named ${name}.`);
  return server;
}

// The names of the servers the mock answers it has.
async function names(mock: MockClaudeMcp) {
  return (await servers(mock)).map((server) => server.name);
}

// The names of the servers the mock lists as removed.
function removedNames(mock: MockClaudeMcp) {
  return mock.removed().map((server) => server.name);
}

test("a server removed from the mock's settings is gone from its answer, and not listed as removed", async () => {
  // Given
  const mock = new MockClaudeMcp();

  // When
  await mock.remove(await listed(mock, 'github'));

  // Then
  assert.deepEqual({ names: await names(mock), removed: removedNames(mock) }, { names: ['claude.ai Linear', 'notes-db', 'sentry'], removed: [] });
});

test('a connector removed from the mock is listed as removed, to put back', async () => {
  // Given
  const mock = new MockClaudeMcp();

  // When
  await mock.remove(await listed(mock, 'claude.ai Linear'));

  // Then
  assert.deepEqual({ names: await names(mock), removed: removedNames(mock) }, { names: ['github', 'notes-db', 'sentry'], removed: ['claude.ai Linear'] });
});

test('a connector put back is in the answer again', async () => {
  // Given
  const mock = new MockClaudeMcp();
  await mock.remove(await listed(mock, 'claude.ai Linear'));

  // When
  mock.putBack('claude.ai Linear');

  // Then
  assert.deepEqual(await names(mock), ['claude.ai Linear', 'github', 'notes-db', 'sentry']);
});
