// Tests for reading what Claude would have in a session on a task from what claude says
// (customizationReplies.main.ts), as claude 2.1 says it. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CustomizationReplies } from './customizationReplies.main.ts';

// For a session that Floqix gives none of your skills.
const noneIsYours = () => false;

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
  const { project } = CustomizationReplies.customizations({ commands: [] }, noneIsYours, { settings, loaded });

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
  const { project } = CustomizationReplies.customizations({ commands: [] }, noneIsYours, { mcpServers });

  // Then
  const expected = [
    { name: 'catalog', runs: 'https://catalog.example.com/mcp' },
    { name: 'inventory', runs: 'node inventory.mjs' },
  ];
  assert.deepEqual(project.mcpServers, expected);
});

test("the skills are those a message can name, wherever they come from, and the project's only its own", () => {
  // Given
  const commands = [
    { name: 'write-tests', source: 'project' },
    { name: 'notes:sum-up' },
    { name: 'compact', builtin: true },
    { name: 'code-review', builtin: true, menuDescription: 'Review the current diff' },
  ];

  // When
  const { skills, project } = CustomizationReplies.customizations({ commands }, noneIsYours);

  // Then
  assert.deepEqual(
    [skills, project.skills].map((each) => each.map((skill) => skill.name)),
    [['write-tests', 'notes:sum-up', 'code-review'], ['write-tests']],
  );
});

test("the skills of yours that Floqix gives claude are among the skills, but aren't the project's own", () => {
  // Given
  // pdf-tools is in a folder called pdf, and the project has a deploy of its own beside yours.
  const commands = [
    { name: 'write-tests', source: 'project' },
    { name: 'house-style', source: 'project' },
    { name: 'pdf-tools', source: 'project', aliases: ['pdf'] },
    { name: 'deploy', source: 'project' },
    { name: '.floqix:deploy', source: 'project' },
  ];

  // When
  const { skills, project } = CustomizationReplies.customizations({ commands }, (name) => ['house-style', 'pdf'].includes(name));

  // Then
  assert.deepEqual(
    [skills, project.skills].map((each) => each.map((skill) => skill.name)),
    [['write-tests', 'house-style', 'pdf-tools', 'deploy'], ['deploy', 'write-tests']],
  );
});

test("answers that aren't as claude gives them say that Claude has nothing", () => {
  // Given
  const replies = { settings: { sources: 3 }, mcpServers: [{}, { name: 3, scope: 'project' }], loaded: { plugins: {} } };

  // When
  const customizations = CustomizationReplies.customizations({}, noneIsYours, replies);

  // Then
  assert.deepEqual(customizations, { skills: [], project: { skills: [], mcpServers: [], plugins: [] } });
});
