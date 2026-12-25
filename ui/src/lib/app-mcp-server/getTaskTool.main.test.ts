// Tests for the tool Claude reads a task with, any one by its ID, or the one its session
// works on (getTaskTool.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../mockSavedTabs.main.ts';
import { SessionTask } from '../sessionTask.main.ts';
import { GetTaskTool } from './getTaskTool.main.ts';

// The tool in a session that works on T-12, or on no task, among the tasks in sessions.
function toolOnTask(sessions: MockSavedTabs) {
  return new GetTaskTool(sessions.savedTasks(), sessions.sessionTask());
}
function toolOnNoTask(sessions: MockSavedTabs) {
  return new GetTaskTool(sessions.savedTasks());
}

test('Claude reads the task its session works on by the names the Tasks page shows, and then its description', () => {
  // Given
  const tool = toolOnTask(new MockSavedTabs());

  // When
  const answer = tool.call({});

  // Then
  const expected = ['T-12: Water the tomatoes', 'Status: In progress', 'Priority: High', 'Project: Garden', '', 'The south bed first.'].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test("a task with nothing filled in says so of each field", () => {
  // Given
  const tool = toolOnTask(new MockSavedTabs({ name: '', description: ' ', status: 'none', priority: 'none', projectId: null }));

  // When
  const answer = tool.call({});

  // Then
  const expected = ['T-12: New task', 'Status: No status', 'Priority: No priority', 'Project: No project', '', 'It has no description.'].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test('Claude reads a task by its ID in a session that works on none', () => {
  // Given
  const tool = toolOnNoTask(new MockSavedTabs());

  // When
  const answer = tool.call({ id: 'T-12' });

  // Then
  const expected = ['T-12: Water the tomatoes', 'Status: In progress', 'Priority: High', 'Project: Garden', '', 'The south bed first.'].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test('Claude reads another task by its ID in a session that works on one', () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.addTask({ id: 13, name: 'Mulch the beds', description: 'With straw.' });
  const tool = toolOnTask(sessions);

  // When
  const answer = tool.call({ id: 'T-13' });

  // Then
  const expected = ['T-13: Mulch the beds', 'Status: No status', 'Priority: No priority', 'Project: No project', '', 'With straw.'].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test('an ID that no task has is an error that says how to find one, even in a session that works on a task', () => {
  // Given
  const tool = toolOnTask(new MockSavedTabs());

  // When
  const answers = ['T-99', 12].map((id) => tool.call({ id }));

  // Then
  assert.deepEqual(answers, [
    { text: 'No task has the ID T-99. list_tasks lists them all.', isError: true },
    { text: 'No task has the ID 12. list_tasks lists them all.', isError: true },
  ]);
});

test('in a session that works on no task, Claude has to say which to read', () => {
  // Given
  const tool = toolOnNoTask(new MockSavedTabs());
  const inputs = [{}, { id: '' }, { id: null }, undefined];

  // When
  const answers = inputs.map((input) => tool.call(input));

  // Then
  const text = 'This session works on no task, so give the ID of the one to read, such as T-12. list_tasks lists them all.';
  assert.deepEqual(
    answers,
    inputs.map(() => ({ text, isError: true })),
  );
});

test('a session that no longer works on a task has none of its own to read, which is an error', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = toolOnTask(sessions);
  sessions.saved = { ...sessions.saved, tasks: [] };

  // When
  const answer = tool.call({});

  // Then
  assert.deepEqual(answer, { text: SessionTask.GONE, isError: true });
});
