import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ArgumentHint } from './argumentHint.ts';

test('a command needs something after its name when its hint is in angle brackets', () => {
  // Given
  const hint = '<what to do>';

  // When
  const needsMore = ArgumentHint.needsMore(hint);

  // Then
  assert.equal(needsMore, true);
});

test('a command needs nothing after its name when its hint says it’s optional, is in square brackets, or is empty', () => {
  // Given
  const hints = ['<optional custom summarization instructions>', '[name]', ''];

  // When
  const needMore = hints.filter((hint) => ArgumentHint.needsMore(hint));

  // Then
  assert.deepEqual(needMore, []);
});
