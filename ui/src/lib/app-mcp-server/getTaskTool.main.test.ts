// Tests for the tool Claude reads the task its session works on with (getTaskTool.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../mockSavedTabs.main.ts';
import { GetTaskTool } from './getTaskTool.main.ts';

test('Claude reads the task by the names the Tasks page shows, and then its description', () => {
  // Given
  const tool = new GetTaskTool(new MockSavedTabs().sessionTask());

  // When
  const answer = tool.call();

  // Then
  const expected = ['T-12: Water the tomatoes', 'Status: In progress', 'Priority: High', 'Project: Garden', '', 'The south bed first.'].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test("a task with nothing filled in says so of each field", () => {
  // Given
  const tool = new GetTaskTool(new MockSavedTabs({ name: '', description: ' ', status: 'none', priority: 'none', projectId: null }).sessionTask());

  // When
  const answer = tool.call();

  // Then
  const expected = ['T-12: New task', 'Status: No status', 'Priority: No priority', 'Project: No project', '', 'It has no description.'].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test('a task that has been deleted is an error', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = new GetTaskTool(sessions.sessionTask());
  sessions.saved = { ...sessions.saved, tasks: [] };

  // When
  const answer = tool.call();

  // Then
  assert.deepEqual(answer, { text: "The task this session worked on isn't on the user's Tasks page any more.", isError: true });
});
