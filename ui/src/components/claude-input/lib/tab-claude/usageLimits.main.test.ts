// Tests for how close your account is to its usage limit, from claude's reports of it
// (usageLimits.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { UsageLimits } from './usageLimits.main.ts';

test('the window nearest its limit is the fullest', () => {
  // Given
  const info = { unifiedWindows: { five_hour: { utilization: 0.2, resetsAt: 100 }, seven_day: { utilization: 0.5, resetsAt: 50 } } };

  // When
  const limit = UsageLimits.nearest(info);

  // Then
  assert.deepEqual(limit, { percent: 50, window: 'seven_day', resetsAt: 50_000 });
});

test('of two windows as full, the nearest is the one that starts again later', () => {
  // Given
  const info = { unifiedWindows: { five_hour: { utilization: 0.5, resetsAt: 100 }, seven_day: { utilization: 0.5, resetsAt: 900 } } };

  // When
  const limit = UsageLimits.nearest(info);

  // Then
  assert.deepEqual(limit, { percent: 50, window: 'seven_day', resetsAt: 900_000 });
});

test('a window claude says is reached is all used', () => {
  // Given
  const info = { unifiedWindows: { five_hour: { status: 'rejected' }, seven_day: { utilization: 0.9 } } };

  // When
  const limit = UsageLimits.nearest(info);

  // Then
  assert.deepEqual(limit, { percent: 100, window: 'five_hour', resetsAt: undefined });
});

test('a report that names no windows is about the window it says', () => {
  // Given
  const info = { utilization: 0.25, rateLimitType: 'five_hour', resetsAt: 10 };

  // When
  const limit = UsageLimits.nearest(info);

  // Then
  assert.deepEqual(limit, { percent: 25, window: 'five_hour', resetsAt: 10_000 });
});

test('without a report, or with no window it can read, there is no limit to show', () => {
  // Given
  const reports = [undefined, { unifiedWindows: { five_hour: { status: 'allowed' } } }];

  // When
  const limits = reports.map(UsageLimits.nearest);

  // Then
  assert.deepEqual(limits, [undefined, undefined]);
});
