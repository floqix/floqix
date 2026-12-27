// Tests for every value a task's status can have (taskStatuses.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TaskStatuses } from './taskStatuses.ts';

test('the statuses are listed in the order their menu has them', () => {
  // Given
  const all = TaskStatuses.ALL;

  // When
  const labels = all.map(({ label }) => label);

  // Then
  assert.deepEqual(labels, ['No status', 'To do', 'In progress', 'Blocked', 'User input', 'Review', 'Done']);
});

test('a status saved as text is the one with that text', () => {
  // Given
  const text = 'input';

  // When
  const status = TaskStatuses.of(text);

  // Then
  assert.equal(status.label, 'User input');
});

test('text that is no status is No status', () => {
  // Given
  const text = 'someday';

  // When
  const status = TaskStatuses.of(text);

  // Then
  assert.equal(status.label, 'No status');
});
