// Tests for adding up the messages on a channel between the page and the main process
// (channelTrafficTotal.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ChannelTrafficTotal } from './channelTrafficTotal.main.ts';

test("adds up a channel's messages and the main process's time on them", () => {
  // Given
  const total = new ChannelTrafficTotal('sessions:save-chat', 'request');

  // When
  for (const [busyMs, answerMs] of [[2, 10], [1, 5]]) total.record(busyMs, answerMs);

  // Then
  const expected = { channel: 'sessions:save-chat', direction: 'request', count: 2, busyMs: 3, answerMs: 15 };
  assert.deepEqual(total.traffic(), expected);
});

test('gives a copy, which later messages leave as it was', () => {
  // Given
  const total = new ChannelTrafficTotal('tabs:changed', 'event');
  total.record(1, 1);
  const traffic = total.traffic();

  // When
  total.record(4, 4);

  // Then
  const expected = { channel: 'tabs:changed', direction: 'event', count: 1, busyMs: 1, answerMs: 1 };
  assert.deepEqual(traffic, expected);
});
