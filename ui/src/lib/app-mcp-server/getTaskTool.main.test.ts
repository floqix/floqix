// Tests for the tool Claude reads the task its session works on with (getTaskTool.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { MockSavedTabs } from '../mockSavedTabs.main.ts';
import { SessionTask } from '../sessionTask.main.ts';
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

test('a session that no longer works on a task has none to read, which is an error', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = new GetTaskTool(sessions.sessionTask());
  sessions.saved = { ...sessions.saved, tasks: [] };

  // When
  const answer = tool.call();

  // Then
  assert.deepEqual(answer, { text: SessionTask.GONE, isError: true });
});

test("Claude gets the task's images after its text, but for one that has gone", (t) => {
  // Given
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'get-task-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const png = Buffer.from('\x89PNG\r\n\x1a\nbeds', 'latin1');
  fs.writeFileSync(path.join(folder, 'image.png'), png);
  const images = ['image.png', 'gone.png'].map((name) => ({ name, size: png.length, path: path.join(folder, name) }));
  const tool = new GetTaskTool(new MockSavedTabs({ images }).sessionTask());

  // When
  const answer = tool.call();

  // Then
  assert.deepEqual(answer.images, [{ data: png.toString('base64'), mimeType: 'image/png' }]);
});
