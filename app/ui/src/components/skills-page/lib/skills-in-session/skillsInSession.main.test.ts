// Tests for the skills in your list as the + menu lists them for a chat's session
// (skillsInSession.main.ts).
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import type { Skill } from '../../../../lib/bridge.ts';
import { TestSessionCustomizations } from '../../../../lib/customizations/customized-projects/session-customizations/testSessionCustomizations.main.ts';
import { SkillsInSession } from './skillsInSession.main.ts';

function skill(folder: string): Skill {
  return { path: folder, name: path.basename(folder), description: '', instructions: '', files: [], scope: 'other', place: '' };
}

// A project with a skill of its own, seed-data, which is in your list with pdf, a skill from
// somewhere else.
function projectWithSkill() {
  const project = TempFolder.make();
  return { project, seedData: path.join(project, '.claude', 'skills', 'seed-data'), pdf: path.resolve('/home/sam/skills/pdf') };
}

test("in no project, Claude has the skills that Claude Code finds in the session's folder", () => {
  // Given
  const { project, seedData, pdf } = projectWithSkill();

  // When
  const listed = SkillsInSession.of([skill(seedData), skill(pdf)], { folder: project });

  // Then
  assert.deepEqual(listed, [
    { path: seedData, name: 'seed-data', description: '', always: 'project' },
    { path: pdf, name: 'pdf', description: '' },
  ]);
});

test('in a project, Claude has the skills that are on there alone, even of those that Claude Code would find', () => {
  // Given
  const { project, seedData, pdf } = projectWithSkill();
  const customizations = TestSessionCustomizations.local(project, [seedData, pdf], ['skills/seed-data']);

  // When
  const listed = SkillsInSession.of([skill(seedData), skill(pdf)], { folder: project, customizations });

  // Then
  assert.deepEqual(listed, [
    { path: seedData, name: 'seed-data', description: '', isOnInProject: false },
    { path: pdf, name: 'pdf', description: '', isOnInProject: true },
  ]);
});

test('in a project on a host, too, Claude has the skills that are on there', () => {
  // Given
  const { seedData, pdf } = projectWithSkill();
  const customizations = TestSessionCustomizations.onHost([seedData, pdf], ['skills/seed-data']);

  // When
  const listed = SkillsInSession.of([skill(seedData), skill(pdf)], { customizations });

  // Then
  assert.deepEqual(listed, [
    { path: seedData, name: 'seed-data', description: '', isOnInProject: false },
    { path: pdf, name: 'pdf', description: '', isOnInProject: true },
  ]);
});

test("a skill whose folder is gone isn't listed", () => {
  // Given
  const gone: Skill = { ...skill(path.resolve('/home/sam/skills/pdf')), missing: true };

  // When
  const listed = SkillsInSession.of([gone], { folder: TempFolder.make() });

  // Then
  assert.deepEqual(listed, []);
});
