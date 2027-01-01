// Tests for the groups that the Projects tab counts the projects in (copyFilters.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CopyState } from '../../../../../../../../lib/copy-state/copyState.ts';
import { CopyStates } from '../../../../../../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from '../../../../../../../../lib/project-copies/interfaces/ProjectCopy.ts';
import { CopyFilters } from './copyFilters.ts';

// A copy in a project of its own for each of states.
function copiesIn(...states: CopyState[]): ProjectCopy[] {
  return states.map((state, id) => ({ project: { id, name: `project-${id}`, path: `/code/project-${id}`, open: true }, state }));
}

// What's said of the groups that a copy in state is in.
function labelsOf(state: CopyState) {
  return CopyFilters.groupsOf(copiesIn(state))
    .filter(({ count }) => count > 0)
    .map(({ filter }) => filter.label);
}

test('what a resync would put right, or is putting right, is out of sync', () => {
  // Given
  const states = [CopyStates.OLDER, CopyStates.EDITED, CopyStates.MISSING, CopyStates.FAILED, CopyStates.SYNCING];

  // When
  const labels = states.map(labelsOf);

  // Then
  assert.deepEqual(labels, Array(states.length).fill(['out of sync']));
});

test('any other copy is in one group, but for one still being checked, which is in none', () => {
  // Given
  const states = [CopyStates.SYNCED, CopyStates.OFFLINE, CopyStates.OUTDATED_HOST, CopyStates.NO_FOLDER, CopyStates.OFF, CopyStates.CHECKING];

  // When
  const labels = states.map(labelsOf);

  // Then
  assert.deepEqual(labels, [['synced'], ['offline'], ["can't be checked"], ["can't be checked"], ['off'], []]);
});

test('the groups come in one order, each with how many are in it', () => {
  // Given
  const copies = copiesIn(CopyStates.OFFLINE, CopyStates.SYNCED, CopyStates.EDITED, CopyStates.SYNCED);

  // When
  const groups = CopyFilters.groupsOf(copies);

  // Then
  assert.deepEqual(
    groups.map(({ filter, count }) => `${count} ${filter.label}`),
    ['1 out of sync', '2 synced', '1 offline', "0 can't be checked", '0 off'],
  );
});
