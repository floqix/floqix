import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ReconnectDelay } from './reconnectDelay.main.ts';

test('waits twice as long after each attempt that fails, up to a minute', () => {
  // Given
  const delay = new ReconnectDelay();

  // When
  const waits = Array.from({ length: 8 }, () => delay.next());

  // Then
  assert.deepEqual(waits, [2000, 4000, 8000, 16000, 32000, 60000, 60000, 60000]);
});

test('waits a moment again once an attempt has succeeded', () => {
  // Given
  const delay = new ReconnectDelay();
  delay.next();
  delay.next();

  // When
  delay.reset();

  // Then
  assert.equal(delay.next(), 2000);
});
