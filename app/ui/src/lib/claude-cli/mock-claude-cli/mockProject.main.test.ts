// Tests for what the mock claude reads of the folder it works in (mockProject.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import type { ProjectFiles } from './interfaces/ProjectFiles.main.ts';
import { MockProject } from './mockProject.main.ts';

// The project in a folder of its own that holds files, by their paths, until the test t ends.
function projectWith(t: TestContext, files: ProjectFiles) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-mock-project-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
    fs.writeFileSync(path.join(folder, file), text);
  }
  return new MockProject(folder);
}

test("its skills are listed as claude lists a project's", (t) => {
  // Given
  const project = projectWith(t, { '.claude/skills/write-tests/SKILL.md': '---\nname: write-tests\ndescription: Writes the tests\n---\nWrite them.\n' });

  // When
  const skills = project.skills();

  // Then
  const expected = [{ name: 'write-tests', description: 'Writes the tests (project)', argumentHint: '', source: 'project', descriptionEnding: ' (project)' }];
  assert.deepEqual(skills, expected);
});

test('a folder with no SKILL.md in it is no skill', (t) => {
  // Given
  const project = projectWith(t, { '.claude/skills/shared/notes.md': 'Notes the skills share.\n' });

  // When
  const skills = project.skills();

  // Then
  assert.deepEqual(skills, []);
});

test('its MCP servers are reported as claude reports them before it has connected', (t) => {
  // Given
  const project = projectWith(t, { '.mcp.json': JSON.stringify({ mcpServers: { inventory: { command: 'node', args: ['inventory.mjs'] } } }) });

  // When
  const servers = project.mcpServers();

  // Then
  assert.deepEqual(servers, [{ name: 'inventory', status: 'pending', config: { type: 'stdio', command: 'node', args: ['inventory.mjs'] }, scope: 'project' }]);
});

test('its settings are those in its .claude/settings.json', (t) => {
  // Given
  const project = projectWith(t, { '.claude/settings.json': '{ "enabledPlugins": { "garden@community": true } }' });

  // When
  const settings = project.settings();

  // Then
  assert.deepEqual(settings, { enabledPlugins: { 'garden@community': true } });
});

test('the model and effort level to work with are those its settings give, with the level that their environment sets, and the one they lock', (t) => {
  // Given
  const project = projectWith(t, { '.claude/settings.json': '{ "model": "sonnet", "effortLevel": "low", "env": { "CLAUDE_CODE_EFFORT_LEVEL": "high" }, "lockedEffortLevel": "medium" }' });

  // When
  const settings = project.modelSettings();

  // Then
  assert.deepEqual(settings, { model: 'sonnet', effortLevel: 'low', effortVariable: 'high', lockedEffortLevel: 'medium' });
});

test('settings that say nothing of the model give none of them', (t) => {
  // Given
  const project = projectWith(t, { '.claude/settings.json': '{ "enabledPlugins": {} }' });

  // When
  const settings = project.modelSettings();

  // Then
  assert.deepEqual(settings, { model: undefined, effortLevel: undefined, effortVariable: undefined, lockedEffortLevel: undefined });
});

test("a folder that isn't there gives nothing", () => {
  // Given
  const project = new MockProject(path.join(os.tmpdir(), 'floqix-no-such-project'));

  // When
  const given = [project.skills(), project.mcpServers(), project.settings(), project.modelSettings()];

  // Then
  assert.deepEqual(given, [[], [], undefined, {}]);
});
