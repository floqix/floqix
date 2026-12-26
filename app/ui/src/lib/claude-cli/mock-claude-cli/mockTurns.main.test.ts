// Tests for the turns a mock claude answers its messages with (mockTurns.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockTurns } from './mockTurns.main.ts';

test('the turns are handed out in order, then the last again once all have been', () => {
  // Given
  const first = [{ at: 2000, line: '{"type":"result","result":"One"}' }];
  const second = [{ at: 2000, line: '{"type":"result","result":"Two"}' }];
  const turns = new MockTurns([first, second]);

  // When
  const handedOut = [turns.next(), turns.next(), turns.next()];

  // Then
  assert.deepEqual(handedOut, [first, second, second]);
});
