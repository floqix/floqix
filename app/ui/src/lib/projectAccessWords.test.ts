// Tests for which project's sessions may read those in which other, in words
// (projectAccessWords.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Host, Project } from './bridge.ts';
import { ProjectAccessWords } from './projectAccessWords.ts';

const HOSTS: Host[] = [
  { id: 1, name: 'build-box', address: 'build-box' },
  { id: 2, name: 'gpu-1', address: 'gpu-1', linux: { user: 'dev', port: 2222 } },
];

const PROJECTS: Project[] = [
  { id: 1, name: 'garden', path: '/projects/garden', open: true },
  { id: 2, name: 'shop-api', path: '/workspace/shop-api', open: true, hostId: 1 },
  { id: 3, name: 'notebooks', path: '/home/dev/notebooks', open: true, hostId: 2 },
];

// The words for the sessions in the project whose ID is readerId reading those in projectId's.
function words(readerId: number | null, projectId: number | null) {
  return new ProjectAccessWords({ readerId, projectId }, PROJECTS, HOSTS);
}

test('the question names both projects, and the host of the one that would be read', () => {
  // Given
  const each = [words(1, 2), words(2, 1), words(null, 3), words(3, null)];

  // When
  const questions = each.map((access) => access.question());

  // Then
  assert.deepEqual(questions, [
    'Do you want to let the sessions in garden read those in shop-api on build-box?',
    'Do you want to let the sessions in shop-api read those in garden?',
    'Do you want to let the sessions in no project read those in notebooks on gpu-1?',
    'Do you want to let the sessions in notebooks read those in no project?',
  ]);
});

test('once allowed, it says the same as a statement', () => {
  // Given
  const each = [words(1, 2), words(null, 1)];

  // When
  const allowed = each.map((access) => access.allowed());

  // Then
  assert.deepEqual(allowed, ['Sessions in garden can read those in shop-api on build-box', 'Sessions in no project can read those in garden']);
});

test('where the sessions that read run says where what they read goes, on a host', () => {
  // Given
  const each = [words(1, 2), words(2, 1), words(3, 1), words(null, 1)];

  // When
  const where = each.map((access) => access.whereItGoes());

  // Then
  assert.deepEqual(where, [
    'garden is on your local machine.',
    'shop-api is in the container build-box, so what its sessions read goes there.',
    'notebooks is on the SSH host gpu-1, so what its sessions read goes there.',
    'Sessions in no project run on your local machine.',
  ]);
});
