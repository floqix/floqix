// Tests of the null that stands for no project in the saved sessions' file
// (noProjectNulls.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SavedTabs } from '../../lib/bridge.ts';
import { NoProjectNulls } from './noProjectNulls.main.ts';

// The sessions as they are in the app, with a tab, a task, the task you're writing and access
// that have no project.
const IN_APP: SavedTabs = {
  tabs: [
    { id: 1, title: 'Session 1' },
    { id: 2, title: 'Session 2', projectId: 3 },
  ],
  selectedId: 1,
  nextId: 3,
  projects: [{ id: 3, name: 'Garden', path: '/projects/garden', open: true }],
  nextProjectId: 4,
  tasks: [
    { id: 1, name: 'Water the tomatoes', description: '' },
    { id: 2, name: 'Prune the roses', description: '', projectId: 3 },
  ],
  taskDraft: { name: 'Rake the leaves', description: '' },
  projectAccess: [{ projectId: 3 }],
};

test('a tab, a task and access saved with null for no project are read with none', () => {
  // Given
  const text = JSON.stringify({ tabs: [{ id: 1, projectId: null }], tasks: [{ id: 2, projectId: null }], projectAccess: [{ readerId: null, projectId: 3 }] });

  // When
  const saved = JSON.parse(text, NoProjectNulls.reviver);

  // Then
  assert.deepEqual(saved, { tabs: [{ id: 1 }], tasks: [{ id: 2 }], projectAccess: [{ projectId: 3 }] });
});

test('a project that is there is read as it was saved', () => {
  // Given
  const text = JSON.stringify({ tabs: [{ id: 1, projectId: 4, folder: null }] });

  // When
  const saved = JSON.parse(text, NoProjectNulls.reviver);

  // Then
  assert.deepEqual(saved, { tabs: [{ id: 1, projectId: 4, folder: null }] });
});

// 1.8.0 deletes a task that has no projectId at all, as it opens the sessions a later version
// saved.
test('the file has null for each project left out, as the versions up to 1.8.0 need', () => {
  // Given
  const saved = IN_APP;

  // When
  const inFile = NoProjectNulls.putBack(saved);

  // Then
  const expected = {
    ...IN_APP,
    tabs: [
      { id: 1, title: 'Session 1', projectId: null },
      { id: 2, title: 'Session 2', projectId: 3 },
    ],
    tasks: [
      { id: 1, name: 'Water the tomatoes', description: '', projectId: null },
      { id: 2, name: 'Prune the roses', description: '', projectId: 3 },
    ],
    taskDraft: { name: 'Rake the leaves', description: '', projectId: null },
    projectAccess: [{ readerId: null, projectId: 3 }],
  };
  assert.deepEqual(inFile, expected);
});

test('what the file has is read back as the sessions were in the app', () => {
  // Given
  const text = JSON.stringify(NoProjectNulls.putBack(IN_APP));

  // When
  const saved = JSON.parse(text, NoProjectNulls.reviver);

  // Then
  assert.deepEqual(saved, IN_APP);
});
