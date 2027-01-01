// Tests for the order of the projects in a page's Projects tab (copyOrder.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CopyState } from '../../../../../../../lib/copy-state/copyState.ts';
import { CopyStates } from '../../../../../../../lib/copy-state/copyStates.ts';
import { CopyOrder } from './copyOrder.ts';
import type { ProjectCopy } from '../../../../../../../lib/project-copies/interfaces/ProjectCopy.ts';

const { SYNCED, OLDER, FAILED, OFFLINE, CHECKING, SYNCING } = CopyStates;

// The copies of the projects a, b, c and so on, in states.
function copiesIn(...states: CopyState[]): ProjectCopy[] {
  return states.map((state, id) => ({ project: { id, name: 'abcdef'[id], path: `/code/${id}`, open: true }, state }));
}

// The projects of copies as order has them.
function namesIn(order: CopyOrder, copies: ProjectCopy[]) {
  return order.sorted(copies).map(({ project }) => project.name).join('');
}

test("those that need a resync come first, and those that Floqix can't tell of last, each in your order", () => {
  // Given
  const copies = copiesIn(OFFLINE, SYNCED, OLDER, SYNCED, FAILED);

  // When
  const names = namesIn(new CopyOrder(), copies);

  // Then
  assert.equal(names, 'cebda');
});

test('a project keeps its position as it is synced', () => {
  // Given
  const order = new CopyOrder();
  order.sorted(copiesIn(SYNCED, OLDER, FAILED));

  // When
  const names = [copiesIn(SYNCED, SYNCING, FAILED), copiesIn(SYNCED, SYNCED, FAILED)].map((copies) => namesIn(order, copies));

  // Then
  assert.deepEqual(names, ['bca', 'bca']);
});

test("one that's still being checked takes its position once it's known how it is", () => {
  // Given
  const order = new CopyOrder();

  // When
  const names = [copiesIn(SYNCED, CHECKING, OLDER), copiesIn(SYNCED, OLDER, OLDER)].map((copies) => namesIn(order, copies));

  // Then
  assert.deepEqual(names, ['cab', 'bca']);
});
