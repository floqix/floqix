// Tests for every value a task's priority can have (taskPriorities.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TaskPriorities } from './taskPriorities.ts';

test('the priorities are listed from the most urgent down', () => {
  // Given
  const all = TaskPriorities.ALL;

  // When
  const labels = all.map(({ label }) => label);

  // Then
  assert.deepEqual(labels, ['Urgent', 'High', 'Medium', 'Low', 'No priority']);
});

test('a priority saved as text is the one with that text', () => {
  // Given
  const text = 'medium';

  // When
  const priority = TaskPriorities.of(text);

  // Then
  assert.equal(priority.label, 'Medium');
});

test('text that is no priority is No priority', () => {
  // Given
  const text = 'highest';

  // When
  const priority = TaskPriorities.of(text);

  // Then
  assert.equal(priority.label, 'No priority');
});
