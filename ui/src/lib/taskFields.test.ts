// Tests for how a task's fields read (taskFields.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from './bridge.ts';
import { TaskFields } from './taskFields.ts';

test('the day a task was created says that Claude created it, when it did', () => {
  // Given
  const yours: Task = { id: 12, name: 'Water the tomatoes', description: '', projectId: null, status: 'none', priority: 'none', createdAt: Date.now() };
  const claudes: Task = { ...yours, createdBy: { tabId: 2, title: 'Plan the week' } };

  // When
  const labels = [yours, claudes].map((task) => TaskFields.createdLabel(task));

  // Then
  assert.equal(labels[1], `${labels[0]} by Claude`);
});
