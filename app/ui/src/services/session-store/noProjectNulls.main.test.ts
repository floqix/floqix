// Tests of how sessions saved with null for no project are read (noProjectNulls.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NoProjectNulls } from './noProjectNulls.main.ts';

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
