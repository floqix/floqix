// Tests for the tool Claude sets the status of the task its session works on with
// (setTaskStatusTool.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from '../bridge.ts';
import { MockSavedTabs } from '../mockSavedTabs.main.ts';
import { SessionTask } from '../sessionTask.main.ts';
import { SetTaskStatusTool } from './setTaskStatusTool.main.ts';

// What comes of a call with input for a task at status: what Claude is told, and the
// task's status after.
function set(status: Task['status'], input: unknown) {
  const sessions = new MockSavedTabs({ status });
  const answer = new SetTaskStatusTool(sessions.sessionTask()).call(input);
  return { answer, status: sessions.statuses()?.[0] };
}

test('Claude sets In progress, Blocked, User input, Review and Done, by the names the Tasks page shows', () => {
  // Given
  const names = ['In progress', 'Blocked', 'User input', 'Review', 'Done'];

  // When
  const statuses = names.map((name) => set('none', { status: name }).status);

  // Then
  assert.deepEqual(statuses, ['doing', 'blocked', 'input', 'review', 'done']);
});

test('its schema offers Claude those five alone', () => {
  // Given
  const tool = new SetTaskStatusTool(new MockSavedTabs().sessionTask());

  // When
  const offered = tool.definition.inputSchema.properties.status.enum;

  // Then
  assert.deepEqual(offered, ['In progress', 'Blocked', 'User input', 'Review', 'Done']);
});

test("Claude is told the task's status, and what it was", () => {
  // Given
  const input = { status: 'Review' };

  // When
  const { answer } = set('doing', input);

  // Then
  assert.deepEqual(answer, { text: 'T-12 is at Review now. It was at In progress.' });
});

test("a status that isn't Claude's to set, or isn't one, is an error, and sets nothing", () => {
  // Given
  const inputs = [{ status: 'To do' }, { status: 'No status' }, { status: 'doing' }, { status: 3 }, {}, 'Review', null];

  // When
  const outcomes = inputs.map((input) => set('doing', input));

  // Then
  const expected = { answer: { text: 'status must be one of In progress, Blocked, User input, Review, Done.', isError: true }, status: 'doing' };
  assert.deepEqual(
    outcomes,
    inputs.map(() => expected),
  );
});

test("a task you've set back to To do stays there, for Claude to pick up again, and Claude is told so", () => {
  // Given
  const input = { status: 'Review' };

  // When
  const outcome = set('todo', input);

  // Then
  const text = "T-12 stays at To do, as the user has just set it back there. You'll be asked to pick it up again once you end your turn.";
  assert.deepEqual(outcome, { answer: { text }, status: 'todo' });
});

test('a session that no longer works on a task has no status to set, which is an error', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = new SetTaskStatusTool(sessions.sessionTask());
  sessions.saved = { ...sessions.saved, tasks: [] };

  // When
  const answer = tool.call({ status: 'Review' });

  // Then
  assert.deepEqual(answer, { text: `${SessionTask.GONE} There's no status to set.`, isError: true });
});
