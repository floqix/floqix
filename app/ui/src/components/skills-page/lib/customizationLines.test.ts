// Tests for the line under a skill's, an MCP server's or a plugin's name (customizationLines.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { McpServer, Plugin, Skill } from '../../../lib/bridge.ts';
import { CustomizationLines } from './customizationLines.ts';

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
  contents: { skills: [], commands: [], agents: [], hooks: false, mcpServers: [] },
};

test("a skill's says what it's for, or why it can't", () => {
  // Given
  const skills = [DEPLOY, { ...DEPLOY, description: '' }, { ...DEPLOY, missing: true }];

  // When
  const lines = skills.map(CustomizationLines.ofSkill);

  // Then
  assert.deepEqual(lines, ['Ships the shop.', 'Its SKILL.md has no description.', "Its folder isn't there anymore."]);
});

test("an MCP server's says what it's for, or else what it runs, or else where it comes from", () => {
  // Given
  const servers = [{ ...FILES, description: 'Reads your files.' }, FILES, { ...FILES, runs: '' }];

  // When
  const lines = servers.map(CustomizationLines.ofMcpServer);

  // Then
  assert.deepEqual(lines, ['Reads your files.', 'node files.js', 'User scope']);
});

test("a plugin's says what it's for, or else its ID", () => {
  // Given
  const plugins = [REVIEW, { ...REVIEW, description: '' }];

  // When
  const lines = plugins.map(CustomizationLines.ofPlugin);

  // Then
  assert.deepEqual(lines, ['Reviews a pull request.', 'review@acme']);
});
