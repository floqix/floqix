// Tests for what the app says of a skill or a plugin that it can't copy to a host
// (copyProblemWords.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CopyProblemWords } from './copyProblemWords.ts';

test("what can't be copied says where Claude doesn't have it, and why", () => {
  // Given
  const why = 'Its files come to more than 20 MB, the most Floqix copies.';

  // When
  const words = [CopyProblemWords.inWords(why), CopyProblemWords.inWords(why, 'build-box')];

  // Then
  assert.deepEqual(words, [
    "Floqix can't copy it to containers and SSH hosts, so Claude doesn't have it there. Its files come to more than 20 MB, the most Floqix copies.",
    "Floqix can't copy it to build-box, so Claude doesn't have it there. Its files come to more than 20 MB, the most Floqix copies.",
  ]);
});
