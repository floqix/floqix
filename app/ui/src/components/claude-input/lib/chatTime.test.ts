// Tests for how the chat writes a time and its day (chatTime.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ChatTime } from './chatTime.ts';

// Noon, daysAgo days ago.
function noon(daysAgo: number) {
  const day = new Date();
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() - daysAgo, 12).getTime();
}

test('a day is Today, Yesterday, or else its date', () => {
  // Given
  const times = [noon(0), noon(1), noon(2)];

  // When
  const relative = times.map((time) => ['Today', 'Yesterday'].includes(ChatTime.day(time)));

  // Then
  assert.deepEqual(relative, [true, true, false]);
});

test("a day in another year says which", () => {
  // Given
  const time = new Date(2020, 11, 21, 12).getTime();

  // When
  const day = ChatTime.day(time);

  // Then
  assert.match(day, /2020/);
});

test("a time beside an earlier one has its date only when it's on another day", () => {
  // Given
  const earlier = new Date(2026, 11, 21, 10, 40).getTime();
  const later = [new Date(2026, 11, 21, 14, 36), new Date(2026, 11, 24, 14, 36)].map((date) => date.getTime());

  // When
  const written = later.map((time) => ChatTime.after(earlier, time));

  // Then
  const dated = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  assert.deepEqual(written, [ChatTime.timeOfDay(later[0]), dated.format(later[1])]);
});
