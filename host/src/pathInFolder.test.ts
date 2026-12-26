import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PathInFolder } from './pathInFolder.ts';
import { Refusal } from './refusal.ts';
import { Testing } from './testing.ts';

test('refuses the path of a file outside its folder', () => {
  // Given
  const files = ['SKILL.md', '.claude-plugin/plugin.json', '../escaped', 'a/../../escaped', '/absolute', 'a//b', './a', 'a\\b', ''];

  // When
  const refused = files.filter((file) => Testing.failsWith(() => PathInFolder.check(file), Refusal));

  // Then
  assert.deepEqual(refused, files.slice(2));
});
