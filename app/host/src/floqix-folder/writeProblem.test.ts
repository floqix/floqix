// Tests for the plain words for why a file couldn't be written (writeProblem.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WriteProblem } from './writeProblem.ts';

const NOT_ALLOWED = "Floqix can't write to the project's folder.";

// The errors that a system gives with codes, for a call of its own (syscall).
function errorsOf(codes: string[], syscall: string) {
  return codes.map((code) => Object.assign(new Error(`${code}: as the system says it`), { code, syscall }));
}

// What's said of error.
function said(error: Error) {
  const problem = WriteProblem.of(error);
  return problem instanceof Error ? problem.message : '';
}

test("the system's refusals are said in plain words, and any other error stays as it is", () => {
  // Given
  const errors = errorsOf(['EACCES', 'EPERM', 'EROFS', 'EBUSY', 'ENOSPC', 'EMFILE'], 'open');

  // When
  const problems = errors.map(said);

  // Then
  assert.deepEqual(problems, [NOT_ALLOWED, NOT_ALLOWED, NOT_ALLOWED, 'Another program is using the files there.', 'The disk is full.', 'EMFILE: as the system says it']);
});

test("a copy that can't be moved is said to be one that can't be replaced, as another program may have it open", () => {
  // Given
  const errors = errorsOf(['EACCES', 'EPERM'], 'rename');

  // When
  const problems = new Set(errors.map(said));

  // Then
  assert.deepEqual([...problems], ["Floqix can't replace the files there. Another program may be using them."]);
});
