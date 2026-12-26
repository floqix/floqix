import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Testing } from '../../../../../host/src/testing.ts';
import { ProjectSkillsReader } from './projectSkillsReader.main.ts';

// A connection that answers projectSkills with skills, or rejects it as a host server from
// before it could read them does (skills undefined).
function connectionWith(skills: { folder: string; text: string; files: string[] }[] | undefined) {
  return {
    request: () => (skills ? Promise.resolve({ skills }) : Promise.reject(new Error('The host server has no method called projectSkills.'))),
  };
}

test('reads a skill’s name and description from its SKILL.md, with its project as where it is', () => {
  // Given
  const project = { id: 3, name: 'api-server', path: '/workspace/api-server', open: true, hostId: 1 };
  const skill = { folder: '/workspace/api-server/.claude/skills/db', text: '---\nname: db-migrations\ndescription: Writes migrations.\n---\nWrite them.', files: ['notes.md'] };

  // When
  const read = ProjectSkillsReader.toSkill(project, skill);

  // Then
  const expected = { path: skill.folder, name: 'db-migrations', description: 'Writes migrations.', instructions: 'Write them.', files: ['notes.md'], scope: 'project', place: 'api-server', projectId: 3 };
  assert.deepEqual(read, expected);
});

test('names a skill whose SKILL.md gives no name for its folder', () => {
  // Given
  const project = { id: 3, name: 'api-server', path: '/workspace/api-server', open: true, hostId: 1 };
  const skill = { folder: '/workspace/api-server/.claude/skills/db-migrations', text: '# Migrations', files: [] };

  // When
  const read = ProjectSkillsReader.toSkill(project, skill);

  // Then
  assert.equal(read.name, 'db-migrations');
});

test('reads the skills of a project on the local machine from its folder', async () => {
  // Given
  const folder = Testing.tempFolder();
  fs.mkdirSync(path.join(folder, '.claude', 'skills', 'deploy'), { recursive: true });
  fs.writeFileSync(path.join(folder, '.claude', 'skills', 'deploy', 'SKILL.md'), '---\nname: deploy\n---\n');
  const project = { id: 1, name: 'site', path: folder, open: true };

  // When
  const skills = await ProjectSkillsReader.read([project], () => undefined);

  // Then
  assert.deepEqual(
    skills.map((skill) => skill.name),
    ['deploy'],
  );
});

test('asks a project’s host for its skills', async () => {
  // Given
  const project = { id: 3, name: 'api-server', path: '/workspace/api-server', open: true, hostId: 1 };
  const connection = connectionWith([{ folder: '/workspace/api-server/.claude/skills/db', text: '---\nname: db\n---\n', files: [] }]);

  // When
  const skills = await ProjectSkillsReader.read([project], () => connection);

  // Then
  assert.deepEqual(
    skills.map((skill) => skill.name),
    ['db'],
  );
});

test('lists none for a project whose host server can’t read them', async () => {
  // Given
  const project = { id: 3, name: 'api-server', path: '/workspace/api-server', open: true, hostId: 1 };

  // When
  const skills = await ProjectSkillsReader.read([project], () => connectionWith(undefined));

  // Then
  assert.deepEqual(skills, []);
});

test('lists none for a project whose host the app doesn’t have', async () => {
  // Given
  const project = { id: 3, name: 'api-server', path: '/workspace/api-server', open: true, hostId: 9 };

  // When
  const skills = await ProjectSkillsReader.read([project], () => undefined);

  // Then
  assert.deepEqual(skills, []);
});
