// Tests for what the Projects tab says of the copies (syncWords.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CopyState } from './copy-state/copyState.ts';
import { CopyStates } from './copy-state/copyStates.ts';
import type { ProjectCopy } from './ProjectCopy.ts';
import { SyncWords } from './syncWords.ts';

const { SYNCED, OLDER, FAILED, OFFLINE } = CopyStates;
const FULL = 'The disk is full.';

// The copy in the project called name.
function copyIn(name: string, state: CopyState, problem?: string): ProjectCopy {
  return { project: { id: name.length, name, path: `/code/${name}`, open: true }, state, problem };
}

test('the button says how many projects it resyncs, or tries those that have all failed again', () => {
  // Given
  const due = [[copyIn('shop', OLDER), copyIn('docs', FAILED, FULL)], [copyIn('shop', OLDER)], [copyIn('shop', FAILED, FULL), copyIn('docs', FAILED, FULL)]];

  // When
  const labels = due.map(SyncWords.resyncAll);

  // Then
  assert.deepEqual(labels, ['Resync 2 projects', 'Resync 1 project', 'Try again']);
});

test('a resync that worked names the projects, up to three of them', () => {
  // Given
  const names = ['shop', 'docs', 'mobile-app', 'ranking'];

  // When
  const results = [1, 2, 3, 4].map((count) => SyncWords.result('deploy', names.slice(0, count).map((name) => copyIn(name, SYNCED))));

  // Then
  assert.deepEqual(results, ['Synced deploy to shop.', 'Synced deploy to shop and docs.', 'Synced deploy to shop, docs, and mobile-app.', 'Synced deploy to 4 projects.']);
});

test("a resync that didn't work everywhere says where not, and why", () => {
  // Given
  const copies = [copyIn('shop', SYNCED), copyIn('docs', FAILED, FULL)];

  // When
  const result = SyncWords.result('deploy', copies);

  // Then
  assert.equal(result, "Synced deploy to shop. Couldn't sync it to docs: The disk is full.");
});

test("it leaves out why where there's more than one reason, or none known", () => {
  // Given
  const several = [copyIn('shop', FAILED, FULL), copyIn('docs', FAILED, 'Another program is using the files there.')];
  const unknown = [copyIn('ranking', OFFLINE)];

  // When
  const results = [several, unknown].map((copies) => SyncWords.result('deploy', copies));

  // Then
  assert.deepEqual(results, ["Couldn't sync deploy to shop and docs.", "Couldn't sync deploy to ranking."]);
});
