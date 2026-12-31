// Tests for the reader of each session (sessionReaders.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EventBus } from '../../../../../../../host/src/event-bus/eventBus.ts';
import { SessionReaders } from './sessionReaders.main.ts';

test('a session keeps its reader until its tab is deleted', () => {
  // Given
  const readers = new SessionReaders(new EventBus(), () => {});
  const reader = readers.of(1);

  // When
  const again = readers.of(1);
  readers.forget(1);
  const afterwards = readers.of(1);

  // Then
  assert.deepEqual([again === reader, afterwards === reader], [true, false]);
});
