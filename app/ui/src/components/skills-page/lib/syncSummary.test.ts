// Tests for how the copies of one thing are, taken together (syncSummary.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CopyState } from '../../../lib/copy-state/copyState.ts';
import { CopyStates } from '../../../lib/copy-state/copyStates.ts';
import { SyncSummary } from './syncSummary.ts';

const { SYNCED, OLDER, EDITED, FAILED, UNCOPIABLE, OFFLINE, OUTDATED_HOST, NO_FOLDER, OFF, CHECKING, SYNCING } = CopyStates;

// The summary of a copy in a project of its own for each of states.
function summaryOf(...states: CopyState[]) {
  return new SyncSummary(states.map((state, id) => ({ project: { id, name: `project-${id}`, path: `/code/project-${id}`, open: true }, state })));
}

// What each summary says, and whether that needs you.
function verdicts(summaries: SyncSummary[]) {
  return summaries.map((summary) => [summary.words, summary.state, summary.needsYou()]);
}

test('it says what needs you before anything else, the worst first', () => {
  // Given
  const summaries = [summaryOf(SYNCED, OLDER, FAILED, OFFLINE), summaryOf(EDITED, SYNCED, OLDER, CHECKING), summaryOf(OFFLINE, UNCOPIABLE)];

  // When
  const said = verdicts(summaries);

  // Then
  assert.deepEqual(said, [
    ["1 couldn't sync", FAILED, true],
    ['2 out of sync', OLDER, true],
    ["Can't be copied", UNCOPIABLE, true],
  ]);
});

test('while a copy is being synced, it says only that', () => {
  // Given
  const summaries = [summaryOf(SYNCING, FAILED, OLDER), summaryOf(SYNCING, SYNCED)];

  // When
  const said = verdicts(summaries);

  // Then
  assert.deepEqual(said, [
    ['Syncing…', SYNCING, true],
    ['Syncing…', SYNCING, false],
  ]);
});

test('with nothing that needs you, it says how many are synced', () => {
  // Given
  const summaries = [summaryOf(SYNCED, SYNCED), summaryOf(SYNCED, OFFLINE, SYNCED)];

  // When
  const said = verdicts(summaries);

  // Then
  assert.deepEqual(said, [
    ['Synced', SYNCED, false],
    ['2 of 3 synced', SYNCED, false],
  ]);
});

test("where none can be told, it says why, or only that they can't be when there's more than one reason", () => {
  // Given
  const summaries = [summaryOf(OFFLINE, OFFLINE), summaryOf(NO_FOLDER), summaryOf(OFFLINE, NO_FOLDER)];

  // When
  const said = verdicts(summaries);

  // Then
  assert.deepEqual(said, [
    ['Offline', OFFLINE, false],
    ['Folder not found', NO_FOLDER, false],
    ["Can't check", OUTDATED_HOST, false],
  ]);
});

test("it passes over the projects that it's off in, unless that's all of them", () => {
  // Given
  const summaries = [summaryOf(SYNCED, OFF, SYNCED), summaryOf(OFF, OLDER), summaryOf(OFFLINE, OFF), summaryOf(OFF, OFF)];

  // When
  const said = verdicts(summaries);

  // Then
  assert.deepEqual(said, [
    ['Synced', SYNCED, false],
    ['1 out of sync', OLDER, true],
    ['Offline', OFFLINE, false],
    ['Off', OFF, false],
  ]);
});

test('it says nothing with no projects, nor until every copy has been checked', () => {
  // Given
  const summaries = [summaryOf(), summaryOf(SYNCED, CHECKING)];

  // When
  const words = summaries.map((summary) => summary.words);

  // Then
  assert.deepEqual(words, ['', '']);
});
