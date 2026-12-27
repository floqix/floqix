// Tests for how the Events tab writes when an event was received or removed (eventTime.ts), in
// whichever way the system that runs them writes dates and times. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EventTime } from './eventTime.ts';

test('the time has the milliseconds, on the 24-hour clock', () => {
  // Given
  const at = new Date(2026, 11, 26, 0, 5, 12, 48).getTime();

  // When
  const time = EventTime.time(at);

  // Then
  assert.match(time, /^00\D05\D12\D048$/);
});

test('the date has its year only once that is over', () => {
  // Given
  const now = new Date();
  const dates = [now.getTime(), new Date(now.getFullYear() - 1, 11, 26).getTime()];

  // When
  const withYear = dates.map((at) => EventTime.date(at).includes(String(new Date(at).getFullYear())));

  // Then
  assert.deepEqual(withYear, [false, true]);
});

test('an event with no time of its removal is still on the bus, or no one knows', () => {
  // Given
  const onBus = [true, false];

  // When
  const words = onBus.map(EventTime.noRemoval);

  // Then
  assert.deepEqual(words, ['–', 'Unknown']);
});
