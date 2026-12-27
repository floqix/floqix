// Tests for the IDs a claude run gives its answers (AnswerNumbering in
// answerNumbering.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AnswerNumbering } from './answerNumbering.main.ts';

test("a run's answers are numbered from 0 after the run's ID", () => {
  // Given
  const numbering = new AnswerNumbering('run-1');

  // When
  const ids = [numbering.newId(), numbering.newId(), numbering.newId()];

  // Then
  assert.deepEqual(ids, ['run-1:0', 'run-1:1', 'run-1:2']);
});

test("a run taken up again numbers its answers after those it had", () => {
  // Given
  const numbering = new AnswerNumbering('run-1', 2);

  // When
  const id = numbering.newId();

  // Then
  assert.equal(id, 'run-1:2');
});
