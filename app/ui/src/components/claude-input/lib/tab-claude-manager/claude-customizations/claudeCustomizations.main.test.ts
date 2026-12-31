// Tests for finding out what Claude would have in a session on a task
// (claudeCustomizations.main.ts), from the mock claude, which reads the project's folder as
// claude does. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { MockClaudeCli } from '../../../../../lib/claude-cli/mock-claude-cli/mockClaudeCli.main.ts';
import type { ProjectFiles } from '../../../../../lib/claude-cli/mock-claude-cli/interfaces/ProjectFiles.main.ts';
import { ClaudeCustomizations } from './claudeCustomizations.main.ts';

// A mock claude started to say what it has in a project's folder that holds files, by their
// paths, which is there until the test t ends.
function claudeIn(t: TestContext, files: ProjectFiles) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-customizations-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
    fs.writeFileSync(path.join(folder, file), text);
  }
  return new MockClaudeCli([], folder);
}

test("a project's own skills, MCP servers and plugins are found, with the plugins' own", async (t) => {
  // Given
  const claude = claudeIn(t, {
    '.claude/skills/water-beds/SKILL.md': '---\ndescription: Water the beds\n---\nWater them.\n',
    '.claude/settings.json': JSON.stringify({ enabledPlugins: { 'garden@community': true } }),
    '.mcp.json': JSON.stringify({ mcpServers: { inventory: { command: 'node', args: ['inventory.mjs'] } } }),
  });

  // When
  const customizations = await ClaudeCustomizations.read(claude);

  // Then
  const expected = {
    skills: [
      { name: 'garden:plan-beds', description: 'Plan which beds to plant this season', argumentHint: '', aliases: [], kind: 'plugin' },
      { name: 'water-beds', description: 'Water the beds (project)', argumentHint: '', aliases: [], kind: 'skill' },
    ],
    mcpServers: [
      { name: 'garden:weather', runs: 'garden-weather --town "Elm Street"' },
      { name: 'inventory', runs: 'node inventory.mjs' },
    ],
    plugins: [{ name: 'garden', marketplace: 'community' }],
  };
  assert.deepEqual(customizations?.project, expected);
});

test("a project with none of its own gives nothing, whatever Claude has in every one", async (t) => {
  // Given
  const claude = claudeIn(t, {});

  // When
  const customizations = await ClaudeCustomizations.read(claude);

  // Then
  assert.deepEqual(customizations?.project, { skills: [], mcpServers: [], plugins: [] });
});

test("the skills a task can name are all those Claude has, the project's among them", async (t) => {
  // Given
  const claude = claudeIn(t, { '.claude/skills/water-beds/SKILL.md': '---\ndescription: Water the beds\n---\nWater them.\n' });

  // When
  const customizations = await ClaudeCustomizations.read(claude);

  // Then
  assert.deepEqual(customizations?.skills.map((skill) => skill.name), ['floqix:task', 'code-review', 'init', 'summarize-notes', 'garden:plan-beds', 'water-beds']);
});
