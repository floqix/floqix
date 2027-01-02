// Tests for the IDs of what you've added (customizationIds.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CustomizationIds } from './customizationIds.ts';

test('each ID is as projects have been saved with it', () => {
  // Given
  const [folder, plugin, server] = ['/home/sam/skills/deploy', 'review@acme', 'claude.ai Slack'];

  // When
  const ids = [CustomizationIds.ofSkill(folder), CustomizationIds.ofPlugin(plugin), CustomizationIds.ofMcpServer(server)];

  // Then
  assert.deepEqual(ids, ['skills/deploy', 'plugins/review@acme', 'mcpServers/claude.ai Slack']);
});

test('IDs say what each is called, by its kind', () => {
  // Given
  const ids = ['mcpServers/notes', 'skills/deploy', 'plugins/review@acme', 'mcpServers/claude.ai Slack', 'skills/pdf'];

  // When
  const named = CustomizationIds.named(ids);

  // Then
  assert.deepEqual(named, { skills: ['deploy', 'pdf'], plugins: ['review@acme'], mcpServers: ['notes', 'claude.ai Slack'] });
});

test('an ID says whether it is of a plugin', () => {
  // Given
  const ids = [CustomizationIds.ofSkill('/home/sam/skills/plugins'), CustomizationIds.ofPlugin('review@acme'), CustomizationIds.ofMcpServer('plugins/review')];

  // When
  const ofPlugins = ids.map(CustomizationIds.isOfPlugin);

  // Then
  assert.deepEqual(ofPlugins, [false, true, false]);
});

test("a skill's ID is its folder's name, however the path is written", () => {
  // Given
  const folders = ['/home/sam/skills/deploy', '/home/sam/skills/deploy/', 'C:\\Users\\sam\\skills\\deploy'];

  // When
  const ids = folders.map(CustomizationIds.ofSkill);

  // Then
  assert.deepEqual(ids, ['skills/deploy', 'skills/deploy', 'skills/deploy']);
});
