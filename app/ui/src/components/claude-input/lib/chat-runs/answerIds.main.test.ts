// Tests for the IDs a claude run gives its answers (answerIds.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AnswerIds } from './answerIds.main.ts';

test("a run's answers are numbered from 0 after the run's ID", () => {
  // Given
  const answerIds = new AnswerIds('run-1');

  // When
  const ids = [answerIds.newId(), answerIds.newId(), answerIds.newId()];

  // Then
  assert.deepEqual(ids, ['run-1:0', 'run-1:1', 'run-1:2']);
});

test("a run taken up again numbers its answers after those it had", () => {
  // Given
  const answerIds = new AnswerIds('run-1', 2);

  // When
  const id = answerIds.newId();

  // Then
  assert.equal(id, 'run-1:2');
});
