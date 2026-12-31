// Tests for the words on the Skills tab of a project's page (projectSkillsWords.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ProjectSwitches } from '../../../../../lib/projectSwitches.ts';
import { ProjectSkillsWords } from './projectSkillsWords.ts';

// A skill of the project's own called name.
function own(name: string) {
  return { name, description: '', argumentHint: '', aliases: [], kind: 'skill' };
}

test("those that are on are counted, but for what isn't available", () => {
  // Given
  const list = ['skills/api', 'skills/deploy', 'skills/gone', 'skills/tests'].map((id) => ({ id, name: id, line: '', isCopied: true, isAvailable: id !== 'skills/gone' }));

  // When
  const words = ProjectSkillsWords.on(list, new ProjectSwitches(['skills/deploy']));

  // Then
  assert.equal(words, '2 of 4 on');
});

test('the search says how many of each kind it looks through, leaving out a kind with none', () => {
  // Given
  const counts = [
    [12, 3, 2],
    [1, 1, 0],
    [0, 0, 4],
  ];

  // When
  const words = counts.map(([skills, mcpServers, plugins]) => ProjectSkillsWords.search(skills, mcpServers, plugins));

  // Then
  assert.deepEqual(words, ['Search 12 skills, 3 MCP servers, and 2 plugins', 'Search 1 skill and 1 MCP server', 'Search 4 plugins']);
});

test('a container or an SSH host whose host server is from before Claude loaded copies says to update it', () => {
  // Given
  const container = { id: 1, name: 'studio', address: 'studio', reach: 'claude@studio:2222' };
  const sshHost = { id: 2, name: 'build-box', address: 'build-box', reach: 'floqix@build-box:2223', linux: { user: 'dev', port: 2223 } };

  // When
  const words = [container, sshHost].map(ProjectSkillsWords.outdated);

  // Then
  assert.deepEqual(words, [
    'The container studio is too old to give Claude your skills, MCP servers, and plugins. Update it on the Hosts page.',
    'The host server on build-box is too old to give Claude your skills, MCP servers, and plugins. Update it on the Hosts page.',
  ]);
});

test("the project's own skills are named, but not those of a plugin", () => {
  // Given
  const skills = [own('deploy'), own('review:pr'), own('seed-data')];

  // When
  const words = [ProjectSkillsWords.own(skills), ProjectSkillsWords.own([own('review:pr')])];

  // Then
  assert.deepEqual(words, ["Claude also has deploy and seed-data, from the project's own .claude/skills.", '']);
});

test('of many of its own skills, only the first are named', () => {
  // Given
  const skills = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(own);

  // When
  const words = [ProjectSkillsWords.own(skills.slice(0, 5)), ProjectSkillsWords.own(skills)];

  // Then
  assert.deepEqual(words, ["Claude also has a, b, c, d, and e, from the project's own .claude/skills.", "Claude also has a, b, c, d, and 3 more, from the project's own .claude/skills."]);
});
