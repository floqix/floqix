// Tests for which projects' sessions may read those in another (savedProjectAccess.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from './mockSavedTabs.main.ts';

test('the sessions in a project may read their own, and so may those in no project, before you allow anything', () => {
  // Given
  const access = new MockSavedTabs().projectAccess();

  // When
  const allowed = [access.allows(1, 1), access.allows(null, null), access.allows(1, 2), access.allows(null, 1), access.allows(1, null)];

  // Then
  assert.deepEqual(allowed, [true, true, false, false, false]);
});

test('what you allow goes one way, and to no other project', () => {
  // Given
  const access = new MockSavedTabs().projectAccess();

  // When
  access.allow(1, 2);

  // Then
  assert.deepEqual([access.allows(1, 2), access.allows(2, 1), access.allows(1, 3), access.allows(1, null)], [true, false, false, false]);
});

test('what you revoke no longer holds, from the next time it is asked', () => {
  // Given
  const saved = new MockSavedTabs();
  const access = saved.projectAccess();
  access.allow(null, 1);

  // When
  saved.saved = { ...saved.saved, projectAccess: [] };

  // Then
  assert.equal(access.allows(null, 1), false);
});

test('allowing again what you allowed already keeps it once', () => {
  // Given
  const saved = new MockSavedTabs();
  const access = saved.projectAccess();
  access.allow(1, 2);

  // When
  access.allow(1, 2);

  // Then
  assert.deepEqual(saved.saved.projectAccess, [{ readerId: 1, projectId: 2 }]);
});
