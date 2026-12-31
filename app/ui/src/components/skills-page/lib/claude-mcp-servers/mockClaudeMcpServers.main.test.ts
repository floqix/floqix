// Tests for the mock claude's MCP servers (mockClaudeMcpServers.main.ts), as they're
// removed and put back, and of which of them the app copies to your projects.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { McpServer } from '../../../../lib/bridge.ts';
import { MockClaudeMcpServers } from './mockClaudeMcpServers.main.ts';

// The servers the mock answers it has, as the page lists them.
async function servers(mock: MockClaudeMcpServers): Promise<McpServer[]> {
  return (await mock.check()).servers ?? [];
}

// The mock's server named name, as the page lists it.
async function listed(mock: MockClaudeMcpServers, name: string) {
  const server = (await servers(mock)).find((each) => each.name === name);
  if (!server) throw new Error(`The mock has no server named ${name}.`);
  return server;
}

// The names of the servers the mock answers it has.
async function names(mock: MockClaudeMcpServers) {
  return (await servers(mock)).map((server) => server.name);
}

// The names of the servers the mock lists as removed.
function removedNames(mock: MockClaudeMcpServers) {
  return mock.removed().map((server) => server.name);
}

test("a server removed from the mock's settings is gone from its answer, and not listed as removed", async () => {
  // Given
  const mock = new MockClaudeMcpServers();

  // When
  await mock.remove(await listed(mock, 'github'));

  // Then
  assert.deepEqual({ names: await names(mock), removed: removedNames(mock) }, { names: ['claude.ai Linear', 'notes-db', 'sentry'], removed: [] });
});

test('a connector removed from the mock is listed as removed, to put back', async () => {
  // Given
  const mock = new MockClaudeMcpServers();

  // When
  await mock.remove(await listed(mock, 'claude.ai Linear'));

  // Then
  assert.deepEqual({ names: await names(mock), removed: removedNames(mock) }, { names: ['github', 'notes-db', 'sentry'], removed: ['claude.ai Linear'] });
});

test("the servers you've added are those in your settings, but for one removed there", async () => {
  // Given
  const mock = new MockClaudeMcpServers();
  await mock.remove(await listed(mock, 'github'));

  // When
  const added = mock.added();

  // Then
  assert.deepEqual(added, [
    { name: 'sentry', config: { type: 'http', url: 'https://mcp.sentry.dev/mcp' } },
    { name: 'notes-db', config: { type: 'stdio', command: 'node', args: ['tools/notes-db.js'] } },
  ]);
});

test('a connector put back is in the answer again', async () => {
  // Given
  const mock = new MockClaudeMcpServers();
  await mock.remove(await listed(mock, 'claude.ai Linear'));

  // When
  mock.putBack('claude.ai Linear');

  // Then
  assert.deepEqual(await names(mock), ['claude.ai Linear', 'github', 'notes-db', 'sentry']);
});
