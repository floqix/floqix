// Tests for which channel kept the main process busy (busyMessages.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BusyMessages } from './busyMessages.main.ts';

test('the busiest channel is the one whose messages took longest together, in that time alone', () => {
  // Given
  const messages = new BusyMessages();
  messages.record('sessions:save-chat', 900, 400);
  messages.record('claude:event', 1_400, 60);
  messages.record('claude:event', 1_500, 70);
  messages.record('performance:read', 2_000, 500);

  // When
  const busiest = messages.busiestChannel(1_200, 2_010);

  // Then
  assert.deepEqual(busiest, { channel: 'claude:event', ms: 130 });
});

test('no channel is the busiest when no message kept the main process busy', () => {
  // Given
  const messages = new BusyMessages();
  messages.record('claude:event', 1_000, 0.05);
  messages.record('claude:event', 3_000, 50);

  // When
  const busiest = messages.busiestChannel(900, 2_000);

  // Then
  assert.equal(busiest, undefined);
});
