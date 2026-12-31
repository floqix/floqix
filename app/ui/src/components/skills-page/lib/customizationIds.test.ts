// Tests for the IDs of what you've added (customizationIds.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FloqixFolder } from '../../../../../host/src/floqix-folder/floqixFolder.ts';
import { CustomizationIds } from './customizationIds.ts';

test("each ID is the one that a project's .floqix folder has the copy by", () => {
  // Given
  const copies = { skills: [{ name: 'deploy', files: [] }], plugins: [{ name: 'review@acme', files: [] }], mcpServers: [{ name: 'notes', config: {} }] };

  // When
  const ids = [CustomizationIds.ofSkill('/home/sam/skills/deploy'), CustomizationIds.ofPlugin('review@acme'), CustomizationIds.ofMcpServer('notes')];

  // Then
  assert.deepEqual(ids, [...FloqixFolder.hashesOf(copies).keys()]);
});

test("each copy that a project's .floqix folder has goes by its ID", () => {
  // Given
  const contents = { skills: ['deploy', 'pdf'], plugins: ['review@acme'], mcpServers: ['notes'] };

  // When
  const ids = CustomizationIds.of(contents);

  // Then
  assert.deepEqual(ids, ['skills/deploy', 'skills/pdf', 'plugins/review@acme', 'mcpServers/notes']);
});

test('IDs say what a .floqix folder would have', () => {
  // Given
  const contents = { skills: ['deploy', 'pdf'], plugins: ['review@acme'], mcpServers: ['notes', 'claude.ai Slack'] };

  // When
  const named = CustomizationIds.named(CustomizationIds.of(contents));

  // Then
  assert.deepEqual(named, contents);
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
