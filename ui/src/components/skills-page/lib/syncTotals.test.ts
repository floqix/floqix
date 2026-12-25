import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SkillSyncState } from '../../../lib/bridge.ts';
import { SyncTotals } from './syncTotals.ts';

test('what needs you comes first, then what is going on, then how many have the skill', () => {
  // Given
  const cases: SkillSyncState[][] = [[], ['synced', 'syncing', 'failed'], ['synced', 'syncing', 'waiting'], ['synced', 'waiting'], ['synced', 'synced']];

  // When
  const words = cases.map((states) => SyncTotals.of(states).words);

  // Then
  assert.deepEqual(words, ['Local only', '1 of 3 failed', 'Syncing…', '1 of 2 synced', '2 synced']);
});
