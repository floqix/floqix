// Tests for whether a session's folder is there (sessionFolder.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { test } from 'node:test';
import { SessionFolder } from './sessionFolder.main.ts';

test('a folder that is there is one claude can start in', async () => {
  // Given
  const cwd = import.meta.dirname;

  // When
  const problem = await SessionFolder.problemWith(cwd);

  // Then
  assert.equal(problem, undefined);
});

test('a folder that has gone is said to have gone', async () => {
  // Given
  const cwd = path.join(import.meta.dirname, crypto.randomUUID());

  // When
  const problem = await SessionFolder.problemWith(cwd);

  // Then
  assert.equal(problem, `The project's folder isn't there any more: ${cwd}`);
});

test("a folder that isn't an absolute path is one the app can't tell", async () => {
  // Given
  const cwd = 'notes';

  // When
  const problem = await SessionFolder.problemWith(cwd);

  // Then
  assert.equal(problem, "The app couldn't tell which folder the session is in.");
});
