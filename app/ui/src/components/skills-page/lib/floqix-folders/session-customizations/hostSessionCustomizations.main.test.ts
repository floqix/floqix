// Tests for what the claude of a session in a container or on an SSH host has of what you've added to
// Claude (hostSessionCustomizations.main.ts).
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { ProjectSwitches } from '../../../../../lib/projectSwitches.ts';
import { HostSessionCustomizations } from './hostSessionCustomizations.main.ts';

const TO_LOAD = { folder: '/workspace/garden', app: 'this-app', projectId: 1, skills: ['pdf'], plugins: [], mcpServers: [] };

// What the claude of a session has with what has its ID in off turned off in its project.
function customizations(off: string[]) {
  const skillFolders = ['deploy', 'pdf'].map((name) => path.resolve('/home/sam/skills', name));
  return new HostSessionCustomizations({ switches: new ProjectSwitches(off), skillFolders, load: async () => TO_LOAD });
}

test('claude on a host loads the copies there', async () => {
  // When
  const copies = await customizations(['skills/deploy']).copies();

  // Then
  assert.deepEqual(copies, TO_LOAD);
});

test("claude on a host has a skill from its copy when it's in your list and on", () => {
  // When
  const copied = ['deploy', 'pdf', 'seed-data'].filter((name) => customizations(['skills/deploy']).isCopied(name));

  // Then
  assert.deepEqual(copied, ['pdf']);
});

test("what's off on a host needs no settings but for a plugin, and a connector, which claude can have there without a copy", () => {
  // When
  const settings = customizations(['skills/deploy', 'plugins/review@acme', 'mcpServers/github', 'mcpServers/claude.ai Linear']).settings();

  // Then
  assert.deepEqual(settings, { enabledPlugins: { 'review@acme': false }, deniedMcpServers: [{ serverName: 'claude.ai Linear' }] });
});
