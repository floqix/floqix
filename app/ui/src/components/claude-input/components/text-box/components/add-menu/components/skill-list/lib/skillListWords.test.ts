// Tests for what the + menu's list of skills says under them (skillListWords.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SessionSkill } from '../../../../../../../../../lib/bridge.ts';
import { SkillListWords } from './skillListWords.ts';

// Skills in a session in a project, each on there or off.
const inProject = (...on: boolean[]): SessionSkill[] => on.map((isOnInProject, index) => ({ path: `/skills/${index}`, name: `skill-${index}`, description: '', isOnInProject }));

test('in no project, says how many skills there are to install', () => {
  // Given
  const library = [{ path: '/skills/pdf', name: 'pdf', description: '' }];

  // When
  const summary = SkillListWords.summary(library);

  // Then
  assert.equal(summary, '1 skill on the Skills page · Click to install or uninstall');
});

test('in a project, says how many are on there, and how to have another', () => {
  // Given
  const libraries = [inProject(true, false, true), inProject(false, false)];

  // When
  const summaries = libraries.map(SkillListWords.summary);

  // Then
  assert.deepEqual(summaries, ['2 of 3 skills on in this project · Click another to install it here', '0 of 2 skills on in this project · Click one to install it here']);
});

test('in a project where every skill is on, says only that', () => {
  // Given
  const libraries = [inProject(true, true), inProject(true)];

  // When
  const summaries = libraries.map(SkillListWords.summary);

  // Then
  assert.deepEqual(summaries, ['All 2 skills are on in this project', 'Your skill is on in this project']);
});

test("in a project where every skill is on, says how to have one that couldn't be copied there", () => {
  // Given
  const [uncopied] = inProject(true).map((skill) => ({ ...skill, isCopyMissing: true }));
  const libraries = [[uncopied, ...inProject(true)], [uncopied]];

  // When
  const summaries = libraries.map(SkillListWords.summary);

  // Then
  assert.deepEqual(summaries, [
    "All 2 skills are on in this project · Click one that isn't copied to install it here",
    'Your skill is on in this project · Click it to install it here',
  ]);
});
