// Tests for the names of the parts of the app (partNames.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PartNames } from './partNames.ts';

test('the sidebar and the pages are named for what they are', () => {
  // Given
  const ids = ['sidebar', 'performance', 'skills', 'settings', 'tasks', 'task', 'new-task', 'hosts', 'projects'];

  // When
  const names = ids.map((id) => PartNames.partName(id, []));

  // Then
  const expected = ['Sidebar', 'This page', 'Skills page', 'Settings page', 'Tasks page', "A task's page", 'New task page', 'Hosts page', 'Projects page'];
  assert.deepEqual(names, expected);
});

test('a part of a chat is named after its tab', () => {
  // Given
  const tabs = [
    { id: 3, title: 'Fix the build', projectId: null },
    { id: 4, title: 'A name far too long to show whole in a table', projectId: null },
  ];

  // When
  const names = ['conversation:3', 'chat:4', 'text-box:9'].map((id) => PartNames.partName(id, tabs));

  // Then
  const expected = ['Fix the build: conversation', 'A name far too long to show who…: whole chat', 'Session 9, deleted: text box'];
  assert.deepEqual(names, expected);
});
