// Tests for what a project's page has switches for (switchableCustomizations.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { McpServer, Plugin, Skill } from '../../../../../lib/bridge.ts';
import type { SwitchableCustomization } from './SwitchableCustomization.ts';
import { SwitchableCustomizations } from './switchableCustomizations.ts';

const DEPLOY: Skill = { path: '/skills/deploy', name: 'deploy', description: 'Ships the shop.', instructions: '', files: [], scope: 'personal', place: 'Personal' };
const FILES: McpServer = { name: 'files', status: 'connected', scope: 'user', place: 'User scope', transport: 'stdio', runs: 'node files.js', tools: [] };
const REVIEW: Plugin = {
  id: 'review@acme',
  name: 'review',
  description: 'Reviews a pull request.',
  marketplace: 'acme',
  builtIn: false,
  enabled: true,
  scope: 'user',
  place: 'acme',
  locked: false,
  folder: '/plugins/review',
  contents: { skills: [], commands: [], agents: [], hooks: false, mcpServers: [] },
};

test('your skills are listed A to Z, each by its folder', () => {
  // Given
  const skills = [DEPLOY, { ...DEPLOY, path: 'C:\\work\\api', name: 'api-design', description: '' }];

  // When
  const listed = SwitchableCustomizations.ofSkills(skills);

  // Then
  const expected: SwitchableCustomization[] = [
    { id: 'skills/api', name: 'api-design', line: 'Its SKILL.md has no description.', isCopied: true, isAvailable: true },
    { id: 'skills/deploy', name: 'deploy', line: 'Ships the shop.', isCopied: true, isAvailable: true },
  ];
  assert.deepEqual(listed, expected);
});

test("a skill whose folder has gone isn't available", () => {
  // Given
  const skills = [{ ...DEPLOY, missing: true }];

  // When
  const listed = SwitchableCustomizations.ofSkills(skills);

  // Then
  assert.deepEqual(listed, [{ id: 'skills/deploy', name: 'deploy', line: "Its folder isn't there anymore.", isCopied: false, isAvailable: false }]);
});

test("skills whose folders have the same name are listed once, as the last one added that's there", () => {
  // Given
  const skills = [
    { ...DEPLOY, path: '/work/deploy', description: 'The first.' },
    { ...DEPLOY, path: '/home/deploy', description: 'The second.' },
    { ...DEPLOY, path: '/gone/deploy', missing: true },
  ];

  // When
  const lines = SwitchableCustomizations.ofSkills(skills).map(({ line }) => line);

  // Then
  assert.deepEqual(lines, ['The second.']);
});

test("your own MCP servers and claude.ai's connectors are listed, of which only yours are copied", () => {
  // Given
  const servers = [FILES, { ...FILES, name: 'claude.ai Linear', scope: 'claude.ai', runs: 'https://mcp.linear.app/mcp' }, { ...FILES, name: 'plugin:review:notes', scope: 'plugin' }, { ...FILES, name: 'audit', scope: 'managed' }];

  // When
  const listed = SwitchableCustomizations.ofMcpServers(servers);

  // Then
  const expected: SwitchableCustomization[] = [
    { id: 'mcpServers/files', name: 'files', line: 'node files.js', isCopied: true, isAvailable: true },
    { id: 'mcpServers/claude.ai Linear', name: 'claude.ai Linear', line: 'https://mcp.linear.app/mcp', isCopied: false, isAvailable: true },
  ];
  assert.deepEqual(listed, expected);
});

test("the plugins you've installed are listed, and not those that come with Claude Code or your organization", () => {
  // Given
  const plugins = [REVIEW, { ...REVIEW, id: 'commit@builtin', builtIn: true }, { ...REVIEW, id: 'release-notes@acme', scope: 'managed' }, { ...REVIEW, id: 'gone@acme', folder: undefined }];

  // When
  const listed = SwitchableCustomizations.ofPlugins(plugins);

  // Then
  assert.deepEqual(listed, [{ id: 'plugins/review@acme', name: 'review', line: 'Reviews a pull request.', isCopied: true, isAvailable: true }]);
});

test("a plugin that's disabled in Claude Code isn't available, and says so", () => {
  // Given
  const plugins = [{ ...REVIEW, enabled: false }];

  // When
  const listed = SwitchableCustomizations.ofPlugins(plugins);

  // Then
  const line = "It's disabled in Claude Code. Enable it on the Skills page.";
  assert.deepEqual(listed, [{ id: 'plugins/review@acme', name: 'review', line, isCopied: true, isAvailable: false }]);
});

test('a plugin that two settings install is listed once, enabled if it is in either', () => {
  // Given
  const disabled = { ...REVIEW, scope: 'project', enabled: false };

  // When
  const available = [[disabled, REVIEW], [REVIEW, disabled]].map((plugins) => SwitchableCustomizations.ofPlugins(plugins).map(({ isAvailable }) => isAvailable));

  // Then
  assert.deepEqual(available, [[true], [true]]);
});

test('a search looks in the names and in the lines under them', () => {
  // Given
  const list = SwitchableCustomizations.ofSkills([DEPLOY, { ...DEPLOY, path: '/skills/tests', name: 'tests', description: 'Writes the unit tests.' }]);

  // When
  const names = [' DEP ', 'unit', 'ship', 'nothing'].map((query) => SwitchableCustomizations.matching(list, query).map(({ name }) => name));

  // Then
  assert.deepEqual(names, [['deploy'], ['tests'], ['deploy'], []]);
});
