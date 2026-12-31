// Tests for which of what the Skills page lists is copied to your projects (copiedIds.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { McpServer, Plugin, Skill } from './bridge.ts';
import { CopiedIds } from './copiedIds.ts';
import { PluginCustomization } from '../components/skills-page/lib/floqix-folders/customization/pluginCustomization.main.ts';

// A skill of yours, but for what skill says of it.
function skillOf(skill: Partial<Skill>): Skill {
  return { path: '/home/sam/skills/deploy', name: 'deploy', description: '', instructions: '', files: [], scope: 'other', place: 'skills', ...skill };
}

// An MCP server in your own Claude Code settings, but for what server says of it.
function serverOf(server: Partial<McpServer>): McpServer {
  return { name: 'notes', status: 'connected', scope: 'user', place: 'User scope', transport: 'stdio', runs: 'notes', tools: [], ...server };
}

// A plugin you've installed, but for what plugin says of it.
function pluginOf(plugin: Partial<Plugin>): Plugin {
  const contents = { skills: [], commands: [], agents: [], mcpServers: [], hooks: false };
  return { id: 'review@acme', name: 'review', description: '', marketplace: 'acme', builtIn: false, enabled: true, scope: 'user', place: 'acme', locked: false, folder: '/plugins/review', contents, ...plugin };
}

test('the skills you added are copied, but not one that comes with Floqix or whose folder is gone', () => {
  // Given
  const skills = [skillOf({ scope: 'personal' }), skillOf({ scope: 'system' }), skillOf({ missing: true })];

  // When
  const ids = skills.map(CopiedIds.ofSkill);

  // Then
  assert.deepEqual(ids, ['skills/deploy', undefined, undefined]);
});

test('the MCP servers in your own settings are copied, but not a connector, a system one or one you removed', () => {
  // Given
  const servers = [serverOf({}), serverOf({ status: 'disabled' }), serverOf({ scope: 'claude.ai' }), serverOf({ scope: 'system' }), serverOf({ status: 'removed' })];

  // When
  const ids = servers.map(CopiedIds.ofMcpServer);

  // Then
  assert.deepEqual(ids, ['mcpServers/notes', 'mcpServers/notes', undefined, undefined, undefined]);
});

test('the plugins with an ID are the very ones that Floqix copies', () => {
  // Given
  const plugins = [pluginOf({}), pluginOf({ id: 'off@acme', enabled: false }), pluginOf({ id: 'verbs@builtin', builtIn: true, folder: undefined }), pluginOf({ id: 'notes@acme', scope: 'managed' })];

  // When
  const ids = plugins.flatMap((plugin) => CopiedIds.ofPlugin(plugin) ?? []);

  // Then
  assert.deepEqual(
    ids,
    PluginCustomization.installedByYou(plugins).map(({ id }) => id),
  );
});

test('of two skills whose folders have the same name, the one added first gives its place to the other', () => {
  // Given
  const [first, other, last] = [skillOf({ path: '/work/deploy' }), skillOf({ path: '/work/lint' }), skillOf({ path: '/home/sam/skills/deploy' })];

  // When
  const taken = [first, other, last].map((skill) => CopiedIds.isTaken(skill, [first, other, last]));

  // Then
  assert.deepEqual(taken, [true, false, false]);
});

test("a skill keeps its place while the one that has its folder's name is gone", () => {
  // Given
  const [first, last] = [skillOf({ path: '/work/deploy' }), skillOf({ missing: true })];

  // When
  const taken = CopiedIds.isTaken(first, [first, last]);

  // Then
  assert.equal(taken, false);
});
