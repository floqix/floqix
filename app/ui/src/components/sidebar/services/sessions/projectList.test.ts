// Tests for the project that a task Claude creates or changes is for (projectList.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Project } from '../../../../lib/bridge.ts';
import { ProjectList } from './projectList.ts';

const PROJECTS: Project[] = [{ id: 1, name: 'Garden', path: '/projects/garden', open: true }];

test('a task that Claude has for a project you have just deleted is for none', () => {
  // Given
  const wanted = [1, 2, undefined];

  // When
  const ids = wanted.map((projectId) => ProjectList.idForTask(PROJECTS, projectId));

  // Then
  assert.deepEqual(ids, [1, undefined, undefined]);
});
