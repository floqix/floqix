// Tests for the plain words for why a file couldn't be written (writeProblem.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WriteProblem } from './writeProblem.ts';

test("the system's refusals are said in plain words, and any other error stays as it is", () => {
  // Given
  const errors = ['EACCES', 'EPERM', 'EROFS', 'EBUSY', 'ENOSPC', 'EMFILE'].map((code) => Object.assign(new Error(`${code}: as the system says it`), { code }));

  // When
  const said = errors.map((error) => WriteProblem.of(error)).map((error) => (error instanceof Error ? error.message : ''));

  // Then
  const notAllowed = "Floqix can't write to the project's folder.";
  assert.deepEqual(said, [notAllowed, notAllowed, notAllowed, 'Another program is using the files there.', 'The disk is full.', 'EMFILE: as the system says it']);
});
