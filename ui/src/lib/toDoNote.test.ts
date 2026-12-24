// Tests for what the app says setting a task to To do has Claude do (toDoNote.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab, Task } from './bridge.ts';
import { ToDoNote } from './toDoNote.ts';

const TASK: Task = { id: 3, name: 'Water the beds', description: '', projectId: 1, status: 'none', priority: 'none', createdAt: 0 };

// The task's session, in its project, which Claude has worked in.
const SESSION: Tab = { id: 7, title: 'Water the beds', projectId: 1, taskId: 3, lastMessageAt: 1000 };

test('a task with no session has Claude start on it in a new one', () => {
  // When
  const note = ToDoNote.of(TASK, undefined);

  // Then
  assert.equal(note, 'Claude starts on it in a new session');
});

test('a task Claude has worked on is picked up again in its session', () => {
  // When
  const note = ToDoNote.of(TASK, SESSION);

  // Then
  assert.equal(note, 'Claude picks it up again in its session');
});

test('a task whose session Claude never got to is started on there', () => {
  // When
  const note = ToDoNote.of(TASK, { ...SESSION, lastMessageAt: undefined });

  // Then
  assert.equal(note, 'Claude starts on it in its session');
});

test('a task put in another project since has Claude start on it in a new session', () => {
  // When
  const note = ToDoNote.of({ ...TASK, projectId: null }, SESSION);

  // Then
  assert.equal(note, 'Claude starts on it in a new session');
});

test('several tasks at once each have a session', () => {
  // When
  const note = ToDoNote.ofAll([TASK, { ...TASK, id: 4 }], () => undefined);

  // Then
  assert.equal(note, 'Claude starts on each in its own session');
});

test('one task selected has the note it has on its own', () => {
  // When
  const note = ToDoNote.ofAll([TASK], () => SESSION);

  // Then
  assert.equal(note, 'Claude picks it up again in its session');
});

test("Start's tooltip says that it sets the task to To do, and what Claude does then", () => {
  // Given
  const note = ToDoNote.of(TASK, SESSION);

  // When
  const tooltip = ToDoNote.startTooltip(note);

  // Then
  assert.equal(tooltip, 'Sets it to To do, and Claude picks it up again in its session');
});
