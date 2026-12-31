// Tests for the MCP servers you've added to Claude Code, whichever claude has them
// (claudeMcpServers.main.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockClaudeMcpServers } from './mockClaudeMcpServers.main.ts';

// A mock claude whose settings block the MCP server called sentry, which they have too.
class BlockingClaudeMcpServers extends MockClaudeMcpServers {
  protected blockedNames() {
    return ['sentry'];
  }
}

test("a server your settings block isn't among those you've added", () => {
  // Given
  const claude = new BlockingClaudeMcpServers();

  // When
  const added = claude.added();

  // Then
  assert.deepEqual(
    added.map((server) => server.name),
    ['github', 'notes-db'],
  );
});
