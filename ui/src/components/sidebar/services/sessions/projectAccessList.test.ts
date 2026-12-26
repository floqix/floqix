// Tests for what you've let projects' sessions read once some projects have gone
// (projectAccessList.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Project, ProjectAccess } from '../../../../lib/bridge.ts';
import { ProjectAccessList } from './projectAccessList.ts';

// Projects with these IDs.
function projects(...ids: number[]): Project[] {
  return ids.map((id) => ({ id, name: `Project ${id}`, path: `/projects/${id}`, open: true }));
}

const ALL: ProjectAccess[] = [
  { readerId: 1, projectId: 2 },
  { readerId: 2, projectId: null },
  { readerId: null, projectId: 3 },
];

test('access goes with either of its projects', () => {
  // Given
  const left = projects(1, 3);

  // When
  const access = ProjectAccessList.among(ALL, left);

  // Then
  assert.deepEqual(access, [{ readerId: null, projectId: 3 }]);
});

test("it's the same list while every project is there, so nothing is saved for no change", () => {
  // Given
  const left = projects(1, 2, 3);

  // When
  const access = ProjectAccessList.among(ALL, left);

  // Then
  assert.equal(access, ALL);
});
