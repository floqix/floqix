// Tests for SkillNames (skillNames.ts): which names it takes. That nothing is written or
// removed at one it refuses is in syncedSkills.test.ts.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SkillNames } from './skillNames.ts';

test('takes one part of a path that isn’t hidden as a skill’s folder', () => {
  // Given
  const names = ['pdf', 'my skill', '', '.', '..', '.hidden', 'a/b', 'a\\b', 'a\0b'];

  // When
  const taken = names.filter(SkillNames.isName);

  // Then
  assert.deepEqual(taken, ['pdf', 'my skill']);
});
