// Tests for the tool Claude lists the tasks on the Tasks page with
// (listTasksTool.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../services/session-store/mockSavedTabs.main.ts';
import { ListTasksTool } from './listTasksTool.main.ts';

test('Claude gets every task, in the order you keep them, by the names the Tasks page shows', () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.addTask({ id: 4, name: 'Mulch the beds', projectId: 1, status: 'review', priority: 'low' });
  const tool = new ListTasksTool(sessions.savedTasks());

  // When
  const answer = tool.call();

  // Then
  const expected = [
    'ID: name | status | priority | project',
    'T-12: Water the tomatoes | In progress | High | Garden',
    'T-4: Mulch the beds | Review | Low | Garden',
  ].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test('a task with nothing filled in says so of each field', () => {
  // Given
  const tool = new ListTasksTool(new MockSavedTabs({ name: ' ', status: 'none', priority: 'none', projectId: undefined }).savedTasks());

  // When
  const answer = tool.call();

  // Then
  const expected = ['ID: name | status | priority | project', 'T-12: New task | No status | No priority | No project'].join('\n');
  assert.deepEqual(answer, { text: expected });
});

test("once you've deleted the last task, Claude is told there are none", () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = new ListTasksTool(sessions.savedTasks());
  sessions.saved = { ...sessions.saved, tasks: [] };

  // When
  const answer = tool.call();

  // Then
  assert.deepEqual(answer, { text: "There are no tasks on the user's Tasks page." });
});
