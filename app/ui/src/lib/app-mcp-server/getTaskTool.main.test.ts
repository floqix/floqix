// Tests for the tool Claude reads a task with, any one by its ID, or the one its session
// works on (getTaskTool.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { MockSavedTabs } from '../../services/session-store/mockSavedTabs.main.ts';
import { SessionTask } from './sessionTask.main.ts';
import { GetTaskTool } from './getTaskTool.main.ts';

// The tool in a session that works on T-12, or on no task, among the tasks in sessions.
function toolOnTask(sessions: MockSavedTabs) {
  return new GetTaskTool(sessions.savedTasks(), SessionTask.of(MockSavedTabs.ON_TASK, sessions.savedTasks()));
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
  const tool = toolOnTask(new MockSavedTabs({ name: '', description: ' ', status: 'none', priority: 'none', projectId: undefined }));

  // When
  const answer = tool.call({});

  // Then
  const expected = ['T-12: New task', 'Status: No status', 'Priority: No priority', 'Project: No project', '', 'It has no description.'].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test('a task that Claude created says in which session, for Claude to read that one', () => {
  // Given
  const tool = toolOnTask(new MockSavedTabs({ createdBy: { tabId: 2, title: 'Plan the week' } }));

  // When
  const answer = tool.call({});

  // Then
  const expected = ['T-12: Water the tomatoes', 'Status: In progress', 'Priority: High', 'Project: Garden', 'Created by: Claude in S-2: Plan the week', '', 'The south bed first.'].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test('so does a task of yours that Claude changed', () => {
  // Given
  const tool = toolOnTask(new MockSavedTabs({ changedBy: { tabId: 2, title: 'Plan the week' } }));

  // When
  const answer = tool.call({});

  // Then
  const expected = ['T-12: Water the tomatoes', 'Status: In progress', 'Priority: High', 'Project: Garden', 'Changed by: Claude in S-2: Plan the week', '', 'The south bed first.'].join('\n');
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

test('when there is no such task, it is an error that says so', () => {
  // Given
  const tool = toolOnTask(new MockSavedTabs());

  // When
  const answer = tool.call({ id: 'T-99' });

  // Then
  assert.deepEqual(answer, { text: 'No task has the ID T-99. list_tasks lists them all.', isError: true });
});

test("Claude gets the task's images after its text, but for one that has gone", (t) => {
  // Given
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'get-task-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const png = Buffer.from('\x89PNG\r\n\x1a\nbeds', 'latin1');
  fs.writeFileSync(path.join(folder, 'image.png'), png);
  const images = ['image.png', 'gone.png'].map((name) => ({ name, size: png.length, path: path.join(folder, name) }));
  const tool = toolOnTask(new MockSavedTabs({ images }));

  // When
  const answer = tool.call({});

  // Then
  assert.deepEqual(answer.images, [{ data: png.toString('base64'), mimeType: 'image/png' }]);
});
