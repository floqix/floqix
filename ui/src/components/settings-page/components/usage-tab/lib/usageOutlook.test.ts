// Tests for how the use of your plan is going, in a sentence (usageOutlook.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PlanLimit } from '../../../../../lib/bridge.ts';
import { UsageOutlook } from './usageOutlook.ts';

const NOW = Date.UTC(2026, 11, 19, 12);
const HOUR = 3_600_000;
const WEEK = 7 * 24 * HOUR;

// A reading of the plan read at NOW, with its limits.
function readingOf(...limits: PlanLimit[]) {
  return { limits, readAt: NOW };
}

// The weekly limit with used percent of it used, and passed of its week gone (0 to 1).
function week(used: number, passed: number): PlanLimit {
  return { window: 'seven_day', percent: used, resetsAt: NOW + (1 - passed) * WEEK, state: 'normal' };
}

test('a reached limit says so first, and when it resets', () => {
  // Given
  const usage = readingOf({ window: 'five_hour', percent: 100, resetsAt: NOW + HOUR, state: 'reached' }, week(20, 0.5));

  // When
  const outlook = UsageOutlook.of(usage, NOW);

  // Then
  assert.match(outlook ?? '', /^You've hit your 5-hour limit\. It resets at /);
});

test('a reached limit that usage credits pay past says they pay until it resets', () => {
  // Given
  const usage = readingOf({ window: 'five_hour', percent: 100, resetsAt: NOW + HOUR, state: 'credits' });

  // When
  const outlook = UsageOutlook.of(usage, NOW);

  // Then
  assert.match(outlook ?? '', /^You've hit your 5-hour limit\. Usage credits pay for what you use until it resets at /);
});

test('early in the week, it only says how much of the weekly limit is used', () => {
  // Given
  const usage = readingOf(week(4.4, 0.05));

  // When
  const outlook = UsageOutlook.of(usage, NOW);

  // Then
  assert.equal(outlook, 'Fresh week. 4% of your weekly limit used.');
});

test('used ahead of an even pace, the week will run out before its reset', () => {
  // Given
  const usage = readingOf(week(84, 0.73));

  // When
  const outlook = UsageOutlook.of(usage, NOW);

  // Then
  assert.match(outlook ?? '', /^Heads up\. At this pace, you'll reach your weekly limit before .+'s reset\.$/);
});

test('used behind an even pace, the week is on track', () => {
  // Given
  const usage = readingOf(week(14, 0.18));

  // When
  const outlook = UsageOutlook.of(usage, NOW);

  // Then
  assert.match(outlook ?? '', /^On track\. You should reach .+'s reset with room to spare\.$/);
});

test('a limit that has reset since the reading says nothing of being reached', () => {
  // Given
  const usage = readingOf({ window: 'five_hour', percent: 100, resetsAt: NOW - HOUR, state: 'reached' }, week(14, 0.18));

  // When
  const outlook = UsageOutlook.of(usage, NOW);

  // Then
  assert.match(outlook ?? '', /^On track\./);
});

test('with no limit reached and no weekly limit, there is nothing to say', () => {
  // Given
  const usage = readingOf({ window: 'five_hour', percent: 30, resetsAt: NOW + HOUR, state: 'normal' });

  // When
  const outlook = UsageOutlook.of(usage, NOW);

  // Then
  assert.equal(outlook, undefined);
});
