// Tests for what the claude of a session in a container or on an SSH host has of what you've added to
// Claude (hostSessionCustomizations.main.ts).
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { TestSessionCustomizations } from './testSessionCustomizations.main.ts';

// What the claude of a session has with what has its ID in off turned off in its project.
function customizations(off: string[]) {
  return TestSessionCustomizations.onHost(['deploy', 'pdf'].map((name) => path.resolve('/home/sam/skills', name)), off);
}

test("claude on a host has a skill from its copy when it's in your list and on", () => {
  // Given
  const session = customizations(['skills/deploy']);

  // When
  const copied = ['deploy', 'pdf', 'seed-data'].filter((name) => session.isCopied(name));

  // Then
  assert.deepEqual(copied, ['pdf']);
});

test("what's off on a host needs no settings but for a plugin, and a connector, which claude can have there without a copy", () => {
  // Given
  const session = customizations(['skills/deploy', 'plugins/review@acme', 'mcpServers/github', 'mcpServers/claude.ai Linear']);

  // When
  const settings = session.settings();

  // Then
  assert.deepEqual(settings, { enabledPlugins: { 'review@acme': false }, deniedMcpServers: [{ serverName: 'claude.ai Linear' }] });
});
