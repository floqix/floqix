// Tests for how a task's fields read (taskFields.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from '../bridge.ts';
import { ChangedByClaude } from './claudes-part/changedByClaude.ts';
import { CreatedByClaude } from './claudes-part/createdByClaude.ts';
import { TaskFields } from './taskFields.ts';

// A task that only you have written, and the session whose Claude writes some of it.
const YOURS: Task = { id: 12, name: 'Water the tomatoes', description: '', status: 'none', priority: 'none', createdAt: Date.now() };
const CLAUDE = { tabId: 2, title: 'Plan the week' };

test('the day a task was created says that Claude created it, when it did', () => {
  // Given
  const claudes: Task = { ...YOURS, createdBy: CLAUDE };

  // When
  const labels = [YOURS, claudes].map((task) => TaskFields.createdLabel(task));

  // Then
  assert.equal(labels[1], `${labels[0]} by Claude`);
});

test("Claude's part in a task is that it created it, or changed one of yours, and in which session", () => {
  // Given
  const tasks: Task[] = [YOURS, { ...YOURS, createdBy: CLAUDE }, { ...YOURS, changedBy: CLAUDE }];

  // When
  const parts = tasks.map(TaskFields.claudesPart);

  // Then
  assert.deepEqual(parts, [undefined, new CreatedByClaude(CLAUDE), new ChangedByClaude(CLAUDE)]);
});

test('a task waits to be picked up at To do, unless its session was deleted, and at no other status', () => {
  // Given
  const tasks: Task[] = [{ ...YOURS, status: 'todo' }, { ...YOURS, status: 'todo', sessionDeleted: true }, YOURS, { ...YOURS, status: 'doing' }];

  // When
  const waiting = tasks.map(TaskFields.waitsToBePickedUp);

  // Then
  assert.deepEqual(waiting, [true, false, false, false]);
});
