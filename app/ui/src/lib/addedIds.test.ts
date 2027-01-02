// Tests for which of what the Skills page lists you've added yourself (addedIds.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AddedIds } from './addedIds.ts';
import type { Plugin, Skill } from './bridge.ts';

// A skill of yours, but for what skill says of it.
function skillOf(skill: Partial<Skill>): Skill {
  return { path: '/home/sam/skills/deploy', name: 'deploy', description: '', instructions: '', files: [], scope: 'other', place: 'skills', ...skill };
}

// A plugin you've installed, but for what plugin says of it.
function pluginOf(plugin: Partial<Plugin>): Plugin {
  const contents = { skills: [], commands: [], agents: [], mcpServers: [], hooks: false };
  return { id: 'review@acme', name: 'review', description: '', marketplace: 'acme', builtIn: false, enabled: true, scope: 'user', place: 'acme', locked: false, folder: '/plugins/review', contents, ...plugin };
}

test('the skills you added have an ID, but not one that comes with Floqix or whose folder is gone', () => {
  // Given
  const skills = [skillOf({ scope: 'personal' }), skillOf({ scope: 'system' }), skillOf({ missing: true })];

  // When
  const ids = skills.map(AddedIds.ofSkill);

  // Then
  assert.deepEqual(ids, ['skills/deploy', undefined, undefined]);
});

test('the plugins you installed have an ID, disabled or not, but not one built into Claude Code or that your organization manages', () => {
  // Given
  const plugins = [pluginOf({}), pluginOf({ id: 'off@acme', enabled: false }), pluginOf({ id: 'verbs@builtin', builtIn: true, folder: undefined }), pluginOf({ id: 'notes@acme', scope: 'managed' })];

  // When
  const ids = plugins.map(AddedIds.ofPlugin);

  // Then
  assert.deepEqual(ids, ['plugins/review@acme', 'plugins/off@acme', undefined, undefined]);
});

test('of two skills whose folders have the same name, the one added first gives its place to the other', () => {
  // Given
  const [first, other, last] = [skillOf({ path: '/work/deploy' }), skillOf({ path: '/work/lint' }), skillOf({ path: '/home/sam/skills/deploy' })];

  // When
  const taken = [first, other, last].map((skill) => AddedIds.isTaken(skill, [first, other, last]));

  // Then
  assert.deepEqual(taken, [true, false, false]);
});

test("a skill keeps its place while the one that has its folder's name is gone", () => {
  // Given
  const [first, last] = [skillOf({ path: '/work/deploy' }), skillOf({ missing: true })];

  // When
  const taken = AddedIds.isTaken(first, [first, last]);

  // Then
  assert.equal(taken, false);
});
