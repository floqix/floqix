// Tests for the tool Claude sets a task's status with, the one its session works on, or
// any other by its ID (setTaskStatusTool.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from '../bridge.ts';
import { MockSavedTabs } from '../../services/session-store/mockSavedTabs.main.ts';
import { SessionTask } from './sessionTask.main.ts';
import { SetTaskStatusTool } from './setTaskStatusTool.main.ts';

// The tool in a session that works on T-12, or on no task, among the tasks in sessions.
function toolOnTask(sessions: MockSavedTabs) {
  return new SetTaskStatusTool(sessions.savedTasks(), SessionTask.of(MockSavedTabs.ON_TASK, sessions.savedTasks()));
}
function toolOnNoTask(sessions: MockSavedTabs) {
  return new SetTaskStatusTool(sessions.savedTasks());
}

// The sessions with a second task, T-13, at status.
function withSecondTask(status: Task['status']) {
  const sessions = new MockSavedTabs();
  sessions.addTask({ id: 13, name: 'Mulch the beds', status });
  return sessions;
}

// What comes of a call with input in the session that works on T-12, at status: what
// Claude is told, and the task's status after.
function set(status: Task['status'], input: unknown) {
  const sessions = new MockSavedTabs({ status });
  const answer = toolOnTask(sessions).call(input);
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
  const tool = toolOnTask(new MockSavedTabs());

  // When
  const offered = tool.definition.inputSchema.properties.status.enum;

  // Then
  assert.deepEqual(offered, ['In progress', 'Blocked', 'User input', 'Review', 'Done']);
});

test('only in a session that works on a task is Claude told what each status says of it', () => {
  // Given
  const tools = [toolOnTask(new MockSavedTabs()), toolOnNoTask(new MockSavedTabs())];

  // When
  const told = tools.map((tool) => tool.definition.description.includes("- Review: you've finished"));

  // Then
  assert.deepEqual(told, [true, false]);
});

test("in any session, Claude is told to set another task's status only when you ask it to", () => {
  // Given
  const tools = [toolOnTask(new MockSavedTabs()), toolOnNoTask(new MockSavedTabs())];

  // When
  const told = tools.map((tool) => tool.definition.description.endsWith('set it only when the user asks you to.'));

  // Then
  assert.deepEqual(told, [true, true]);
});

test("Claude is told the task's status, and what it was", () => {
  // Given
  const input = { status: 'Review' };

  // When
  const { answer } = set('doing', input);

  // Then
  assert.deepEqual(answer, { text: 'T-12 is at Review now. It was at In progress.' });
});

test('in a session that works on no task, Claude sets the status of the one whose ID it gives', () => {
  // Given
  const sessions = withSecondTask('review');

  // When
  const answer = toolOnNoTask(sessions).call({ id: 'T-13', status: 'Done' });

  // Then
  assert.deepEqual({ answer, statuses: sessions.statuses() }, { answer: { text: 'T-13 is at Done now. It was at Review.' }, statuses: ['doing', 'done'] });
});

test("in a session that works on a task, Claude sets another's by its ID, and its own stays as it is", () => {
  // Given
  const sessions = withSecondTask('none');

  // When
  toolOnTask(sessions).call({ id: 'T-13', status: 'Done' });

  // Then
  assert.deepEqual(sessions.statuses(), ['doing', 'done']);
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
  const inputs = [{ status: 'Review' }, { id: 'T-12', status: 'Review' }];

  // When
  const outcomes = inputs.map((input) => set('todo', input));

  // Then
  const text = "T-12 stays at To do, as the user has just set it back there. You'll be asked to pick it up again once you end your turn.";
  assert.deepEqual(
    outcomes,
    inputs.map(() => ({ answer: { text }, status: 'todo' })),
  );
});

test("another session's task at To do stays there, for that session to pick up, and Claude is told so", () => {
  // Given
  const sessions = withSecondTask('todo');

  // When
  const answer = toolOnTask(sessions).call({ id: 'T-13', status: 'Done' });

  // Then
  const text = 'T-13 stays at To do, as the user has set it there for another session to pick up. They can change that on the Tasks page.';
  assert.deepEqual({ answer, statuses: sessions.statuses() }, { answer: { text }, statuses: ['doing', 'todo'] });
});

test('a task at To do whose session was deleted takes the status Claude sets, as no session is to pick it up', () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.addTask({ id: 13, name: 'Mulch the beds', status: 'todo', sessionDeleted: true });

  // When
  toolOnTask(sessions).call({ id: 'T-13', status: 'Done' });

  // Then
  assert.deepEqual(sessions.statuses(), ['doing', 'done']);
});

test('in a session that works on no task, Claude has to say which one to set, and nothing is set until it does', () => {
  // Given
  const sessions = new MockSavedTabs();

  // When
  const answer = toolOnNoTask(sessions).call({ status: 'Done' });

  // Then
  const text = 'This session works on no task, so give the ID of the one you mean, such as T-12. list_tasks lists them all.';
  assert.deepEqual({ answer, statuses: sessions.statuses() }, { answer: { text, isError: true }, statuses: ['doing'] });
});

test('a session that no longer works on a task has no status of its own to set, which is an error', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = toolOnTask(sessions);
  sessions.saved = { ...sessions.saved, tasks: [] };

  // When
  const answer = tool.call({ status: 'Review' });

  // Then
  assert.deepEqual(answer, { text: SessionTask.GONE, isError: true });
});
