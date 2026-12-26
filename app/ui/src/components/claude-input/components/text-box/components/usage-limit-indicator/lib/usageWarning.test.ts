// Tests for what the usage-limit indicator says of your plan's limits (usageWarning.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PlanLimit } from '../../../../../../../lib/bridge.ts';
import { UsageWarning } from './usageWarning.ts';

const NOW = Date.UTC(2026, 11, 19, 12);
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

// A reading of the plan read at NOW, with its limits.
function readingOf(...limits: PlanLimit[]) {
  return { limits, readAt: NOW };
}

test('shows nothing while Claude Code warns of no limit, however much of one is used', () => {
  // Given
  const usage = readingOf({ window: 'seven_day', percent: 95, resetsAt: NOW + HOUR, state: 'normal' });

  // When
  const warning = UsageWarning.of(usage, NOW);

  // Then
  assert.equal(warning.shown, false);
});

test('says which limit Claude Code warns is near, how much of it is used, and when it resets', () => {
  // Given
  const usage = readingOf({ window: 'seven_day', percent: 84, resetsAt: NOW + 46 * HOUR, state: 'nearing' });

  // When
  const warning = UsageWarning.of(usage, NOW);

  // Then
  const expected = { shown: true, state: 'nearing', label: 'Approaching your weekly limit', detail: '84% used · resets in 1d 22h', resets: '1d 22h' };
  assert.deepEqual(warning, expected);
});

test('says a limit is reached once Claude Code does', () => {
  // Given
  const usage = readingOf({ window: 'five_hour', percent: 100, resetsAt: NOW + 40 * MINUTE, state: 'reached' });

  // When
  const warning = UsageWarning.of(usage, NOW);

  // Then
  const expected = { shown: true, state: 'reached', label: '5-hour limit reached', detail: '100% used · resets in 40m', resets: '40m' };
  assert.deepEqual(warning, expected);
});

test('says usage credits are paying once a limit is reached that they pay past', () => {
  // Given
  const usage = readingOf({ window: 'five_hour', percent: 100, resetsAt: NOW + 40 * MINUTE, state: 'credits' });

  // When
  const warning = UsageWarning.of(usage, NOW);

  // Then
  const expected = { shown: true, state: 'credits', label: 'Using usage credits', detail: '5-hour limit reached · resets in 40m', resets: '40m' };
  assert.deepEqual(warning, expected);
});

test('of the limits it warns of, speaks of a reached one before one that is near', () => {
  // Given
  const usage = readingOf(
    { window: 'seven_day', percent: 90, resetsAt: NOW + 40 * HOUR, state: 'nearing' },
    { window: 'five_hour', percent: 100, resetsAt: NOW + HOUR, state: 'reached' },
  );

  // When
  const warning = UsageWarning.of(usage, NOW);

  // Then
  assert.equal(warning.label, '5-hour limit reached');
});

test('names the weekly limit of a model of its own', () => {
  // Given
  const usage = readingOf({ window: 'seven_day_opus', percent: 80, state: 'nearing' });

  // When
  const warning = UsageWarning.of(usage, NOW);

  // Then
  assert.equal(warning.label, 'Approaching your weekly Opus limit');
});

test('reads 99% just short of the limit, never 100%', () => {
  // Given
  const usage = readingOf({ window: 'five_hour', percent: 99.6, state: 'nearing' });

  // When
  const warning = UsageWarning.of(usage, NOW);

  // Then
  assert.equal(warning.detail, '99% used');
});

test('goes once the limit it warns of has reset', () => {
  // Given
  const usage = readingOf({ window: 'five_hour', percent: 100, resetsAt: NOW - MINUTE, state: 'reached' });

  // When
  const warning = UsageWarning.of(usage, NOW);

  // Then
  assert.equal(warning.shown, false);
});

test('shows nothing before claude has reported on the plan', () => {
  // Given
  const usage = undefined;

  // When
  const warning = UsageWarning.of(usage, NOW);

  // Then
  assert.equal(warning.shown, false);
});
