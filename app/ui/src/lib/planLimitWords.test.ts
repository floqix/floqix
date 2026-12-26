// Tests for what a usage limit of your plan is called, and how long until it resets
// (planLimitWords.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PlanLimitWords } from './planLimitWords.ts';

const NOW = Date.UTC(2026, 11, 19, 12);
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

test("a limit's name is Claude Code's own, with a model's after its weekly limit", () => {
  // Given
  const windows = ['five_hour', 'seven_day', 'seven_day_opus', 'something_new'];

  // When
  const names = windows.map(PlanLimitWords.name);

  // Then
  assert.deepEqual(names, ['5-hour limit', 'Weekly limit', 'Weekly limit · Opus', 'something_new']);
});

test('a sentence calls a limit by its name in lower case, with the model before "limit"', () => {
  // Given
  const windows = ['five_hour', 'seven_day', 'seven_day_sonnet'];

  // When
  const called = windows.map(PlanLimitWords.called);

  // Then
  assert.deepEqual(called, ['5-hour limit', 'weekly limit', 'weekly Sonnet limit']);
});

test('the time left until a reset is in minutes, then hours and minutes, then days and hours', () => {
  // Given
  const resets = [NOW + 40 * MINUTE, NOW + 2 * HOUR + 15 * MINUTE, NOW + 3 * HOUR, NOW + DAY + 22 * HOUR, NOW + 4 * DAY];

  // When
  const left = resets.map((resetsAt) => PlanLimitWords.timeLeft(resetsAt, NOW));

  // Then
  assert.deepEqual(left, ['40m', '2h 15m', '3h', '1d 22h', '4d']);
});
