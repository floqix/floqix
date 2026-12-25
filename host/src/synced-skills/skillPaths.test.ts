// Tests for SkillPaths (skillPaths.ts): which names and paths it takes. That nothing is
// written or removed at one it refuses is in syncedSkills.test.ts.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Refusal } from '../refusal.ts';
import { Testing } from '../testing.ts';
import { SkillPaths } from './skillPaths.ts';

test('takes one part of a path that isn’t hidden as a skill’s folder', () => {
  // Given
  const names = ['pdf', 'my skill', '', '.', '..', '.hidden', 'a/b', 'a\\b', 'a\0b'];

  // When
  const taken = names.filter(SkillPaths.isName);

  // Then
  assert.deepEqual(taken, ['pdf', 'my skill']);
});

test('refuses the path of a file outside its skill’s folder', () => {
  // Given
  const files = ['SKILL.md', 'scripts/read.py', '../escaped', 'a/../../escaped', '/absolute', 'a//b', './a', 'a\\b', ''];

  // When
  const refused = files.filter((file) => Testing.failsWith(() => SkillPaths.checkFile(file), Refusal));

  // Then
  assert.deepEqual(refused, files.slice(2));
});
