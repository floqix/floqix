// Tests for what a task's page says of what its project gives Claude (customizationWords.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ProjectCustomizations } from '../../../../../lib/bridge.ts';
import { CustomizationWords } from './customizationWords.ts';

// A project with the skills, MCP servers and plugins of these names, each plugin from the
// marketplace acme.
function project(skills: string[], mcpServers: string[], plugins: string[]): ProjectCustomizations {
  return {
    skills: skills.map((name) => ({ name, description: '', argumentHint: '', aliases: [], kind: name.includes(':') ? 'plugin' : 'skill' })),
    mcpServers: mcpServers.map((name) => ({ name, runs: '' })),
    plugins: plugins.map((name) => ({ name, marketplace: 'acme' })),
  };
}

test('the line counts what the project gives of each kind, leaving out what it gives none of', () => {
  // Given
  const projects = [project(['a', 'b'], ['c'], ['d']), project([], ['c', 'e'], []), project([], [], [])];

  // When
  const lines = projects.map(CustomizationWords.counts);

  // Then
  assert.deepEqual(lines, ['2 skills · 1 MCP server · 1 plugin', '2 MCP servers', '']);
});

test("a plugin's card says where it comes from and which of the project's are its own", () => {
  // Given
  const customizations = project(['charts:draw', 'charts:export', 'charts-of-ours'], ['charts:data', 'inventory'], ['charts']);

  // When
  const words = CustomizationWords.ofPlugin(customizations.plugins[0], customizations);

  // Then
  assert.equal(words, 'From the acme marketplace, with 2 skills and 1 MCP server.');
});

test("a plugin with no skills or MCP servers says only where it comes from", () => {
  // Given
  const customizations = project(['write-tests'], [], ['code-style']);

  // When
  const words = CustomizationWords.ofPlugin(customizations.plugins[0], customizations);

  // Then
  assert.equal(words, 'From the acme marketplace.');
});
