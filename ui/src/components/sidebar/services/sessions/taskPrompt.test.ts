// Tests for the message that asks Claude to pick up a task (taskPrompt.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from '../../../../lib/bridge.ts';
import { TaskPrompt } from './taskPrompt.ts';

// T-12, at To do, with a name and a description, unless a test gives it others.
function task(fields: Partial<Task> = {}): Task {
  return { id: 12, name: 'Water the tomatoes', description: 'The south bed first.', projectId: 1, status: 'todo', priority: 'none', createdAt: 0, ...fields };
}

test("Claude is asked to work on the task, by its ID and name, with its description under them", () => {
  // Given
  const picked = task();

  // When
  const prompt = TaskPrompt.of(picked, false);

  // Then
  assert.equal(prompt, 'Work on T-12: Water the tomatoes\n\nThe south bed first.');
});

test('a session that has worked on the task before is asked to pick it up again', () => {
  // Given
  const picked = task();

  // When
  const prompt = TaskPrompt.of(picked, true);

  // Then
  assert.equal(prompt, 'Pick up T-12 again: Water the tomatoes\n\nThe south bed first.');
});

test("a task that Claude created says so, with the session it's from, before its description", () => {
  // Given
  const picked = task({ createdBy: { tabId: 2, title: 'Stake the tomatoes' } });

  // When
  const prompt = TaskPrompt.of(picked, false);

  // Then
  assert.equal(prompt, 'Work on T-12: Water the tomatoes\n\nClaude created this task in another session: Stake the tomatoes\n\nThe south bed first.');
});

test("a task with no description, or no name, is asked for with what it has", () => {
  // Given
  const picked = [task({ description: ' \n' }), task({ name: ' ' })];

  // When
  const prompts = picked.map((each) => TaskPrompt.of(each, false));

  // Then
  assert.deepEqual(prompts, ['Work on T-12: Water the tomatoes', 'Work on T-12\n\nThe south bed first.']);
});
