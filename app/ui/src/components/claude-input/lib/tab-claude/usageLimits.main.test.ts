// Tests for how much of your plan is used, from claude's reports of it
// (usageLimits.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { UsageLimits } from './usageLimits.main.ts';

test('each window claude names is a limit, with how much of it is used and when it resets', () => {
  // Given
  const info = { status: 'allowed', rateLimitType: 'five_hour', unifiedWindows: { five_hour: { utilization: 0.25, resetsAt: 100 }, seven_day: { utilization: 0.5, resetsAt: 900 } } };

  // When
  const usage = UsageLimits.reading(info, 5);

  // Then
  const expected = {
    limits: [
      { window: 'five_hour', percent: 25, resetsAt: 100_000, state: 'normal' },
      { window: 'seven_day', percent: 50, resetsAt: 900_000, state: 'normal' },
    ],
    readAt: 5,
  };
  assert.deepEqual(usage, expected);
});

test('the window Claude Code warns of is nearing its limit', () => {
  // Given
  const info = { status: 'allowed_warning', rateLimitType: 'seven_day', unifiedWindows: { five_hour: { utilization: 0.25 }, seven_day: { utilization: 0.75 } } };

  // When
  const states = UsageLimits.reading(info, 0)?.limits.map((limit) => limit.state);

  // Then
  assert.deepEqual(states, ['normal', 'nearing']);
});

test('a window claude says is reached is all used', () => {
  // Given
  const info = { status: 'rejected', rateLimitType: 'five_hour', unifiedWindows: { five_hour: { utilization: 0.5, resetsAt: 100 } } };

  // When
  const limits = UsageLimits.reading(info, 0)?.limits;

  // Then
  assert.deepEqual(limits, [{ window: 'five_hour', percent: 100, resetsAt: 100_000, state: 'reached' }]);
});

test('a reached window that usage credits pay past says so', () => {
  // Given
  const reports = [
    { status: 'rejected', rateLimitType: 'five_hour', isUsingOverage: true, unifiedWindows: { five_hour: { utilization: 1 } } },
    { status: 'rejected', rateLimitType: 'five_hour', overageStatus: 'allowed', unifiedWindows: { five_hour: { utilization: 1 } } },
  ];

  // When
  const states = reports.map((info) => UsageLimits.reading(info, 0)?.limits[0].state);

  // Then
  assert.deepEqual(states, ['credits', 'credits']);
});

test('a report that names no windows is about the window it says', () => {
  // Given
  const info = { status: 'allowed_warning', utilization: 0.25, rateLimitType: 'five_hour', resetsAt: 10 };

  // When
  const limits = UsageLimits.reading(info, 0)?.limits;

  // Then
  assert.deepEqual(limits, [{ window: 'five_hour', percent: 25, resetsAt: 10_000, state: 'nearing' }]);
});

test("the usage credits' own window isn't a limit of the plan", () => {
  // Given
  const info = { status: 'allowed', rateLimitType: 'five_hour', unifiedWindows: { five_hour: { utilization: 0.25 }, overage: { utilization: 0.5 } } };

  // When
  const windows = UsageLimits.reading(info, 0)?.limits.map((limit) => limit.window);

  // Then
  assert.deepEqual(windows, ['five_hour']);
});

test('without a report, or with no limit it can read, there is no reading', () => {
  // Given
  const reports = [undefined, { unifiedWindows: { five_hour: { status: 'allowed' } } }, { utilization: 0.5 }];

  // When
  const readings = reports.map((info) => UsageLimits.reading(info, 0));

  // Then
  assert.deepEqual(readings, [undefined, undefined, undefined]);
});
