// Tests for reading what Claude would have in a session on a task from what claude says
// (customizationReplies.main.ts), as claude 2.1 says it. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CustomizationReplies } from './customizationReplies.main.ts';

test('the plugins enabled are those of the project, and yours for it alone, but not yours everywhere', () => {
  // Given
  const sources = [
    { source: 'userSettings', settings: { enabledPlugins: { 'notes@acme': true } } },
    { source: 'projectSettings', settings: { enabledPlugins: { 'chart-tools@acme': true, 'old-tools@acme': false } } },
    { source: 'localSettings', settings: { enabledPlugins: { 'my-tools@acme': true } } },
  ];

  // When
  const enabled = CustomizationReplies.enabledPlugins({ sources });

  // Then
  assert.deepEqual(enabled, ['chart-tools@acme', 'my-tools@acme']);
});

test("settings that aren't as claude gives them enable nothing", () => {
  // Given
  const settings = [undefined, {}, { sources: 'none' }, { sources: [null, { source: 'projectSettings' }, { source: 'projectSettings', settings: { enabledPlugins: 'all' } }] }];

  // When
  const enabled = settings.map(CustomizationReplies.enabledPlugins);

  // Then
  assert.deepEqual(enabled, [[], [], [], []]);
});

test("a plugin the project enables that didn't load, as when it isn't installed, isn't there", () => {
  // Given
  const settings = { sources: [{ source: 'projectSettings', settings: { enabledPlugins: { 'chart-tools@acme': true, 'missing@acme': true } } }] };
  const loaded = { plugins: [{ name: 'chart-tools', source: 'chart-tools@acme' }, { name: 'notes', source: 'notes@acme' }] };

  // When
  const { project } = CustomizationReplies.customizations({ commands: [] }, settings, undefined, loaded);

  // Then
  assert.deepEqual(project.plugins, [{ name: 'chart-tools', marketplace: 'acme' }]);
});

test("the project's MCP servers are its own and yours for it alone, by name, but not yours everywhere or those you've disabled", () => {
  // Given
  const mcpServers = [
    { name: 'inventory', status: 'pending', scope: 'project', config: { command: 'node', args: ['inventory.mjs'] } },
    { name: 'catalog', status: 'needs-auth', scope: 'local', config: { url: 'https://catalog.example.com/mcp' } },
    { name: 'calendar', status: 'connected', scope: 'user', config: { command: 'calendar-mcp' } },
    { name: 'archive', status: 'disabled', scope: 'project', config: { command: 'archive-mcp' } },
    { name: 'plugin:notes:search', status: 'connected', scope: 'dynamic', config: { command: 'notes-search' } },
  ];

  // When
  const { project } = CustomizationReplies.customizations({ commands: [] }, undefined, { mcpServers }, undefined);

  // Then
  const expected = [
    { name: 'catalog', runs: 'https://catalog.example.com/mcp' },
    { name: 'inventory', runs: 'node inventory.mjs' },
  ];
  assert.deepEqual(project.mcpServers, expected);
});

test("the skills are those a message can use, not Claude Code's own commands or MCP servers' prompts", () => {
  // Given
  const commands = [
    { name: 'compact', builtin: true },
    { name: 'write-tests', source: 'project' },
    { name: 'notes:sum-up' },
    { name: 'calendar:schedule (MCP)' },
  ];

  // When
  const { skills } = CustomizationReplies.customizations({ commands }, undefined, undefined, undefined);

  // Then
  assert.deepEqual(
    skills.map((skill) => skill.name),
    ['write-tests', 'notes:sum-up'],
  );
});

test("answers that aren't as claude gives them say that Claude has nothing", () => {
  // When
  const customizations = CustomizationReplies.customizations({}, { sources: 3 }, { mcpServers: ['inventory', null] }, { plugins: {} });

  // Then
  assert.deepEqual(customizations, { skills: [], project: { skills: [], mcpServers: [], plugins: [] } });
});
