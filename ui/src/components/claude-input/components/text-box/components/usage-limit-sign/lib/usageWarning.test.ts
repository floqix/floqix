// Tests for what the usage-limit sign says of the account's nearest usage limit
// (usageWarning.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { UsageWarning } from './usageWarning.ts';

const NOW = Date.UTC(2026, 11, 19, 12);
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

test('shows nothing while the limit is less than 82% used', () => {
  // Given
  const limit = { percent: 81, window: 'seven_day' };

  // When
  const warning = UsageWarning.of(limit, NOW);

  // Then
  assert.equal(warning.shown, false);
});

test('says the weekly limit is near, and when it resets', () => {
  // Given
  const limit = { percent: 91, window: 'seven_day', resetsAt: NOW + 4 * DAY };

  // When
  const warning = UsageWarning.of(limit, NOW);

  // Then
  assert.deepEqual(warning, {
    shown: true,
    full: false,
    label: 'Approaching weekly limit',
    detail: 'Weekly usage limit 91% used. Resets in 4d.',
    resets: '4d',
  });
});

test('says the limit is reached once it is all used', () => {
  // Given
  const limit = { percent: 100, window: 'five_hour', resetsAt: NOW + 40 * MINUTE };

  // When
  const warning = UsageWarning.of(limit, NOW);

  // Then
  assert.deepEqual(warning, {
    shown: true,
    full: true,
    label: 'Usage limit reached',
    detail: 'Session usage limit 100% used. Resets in 40m.',
    resets: '40m',
  });
});

test('reads 99% just short of the limit, never 100%', () => {
  // Given
  const limit = { percent: 99.6 };

  // When
  const warning = UsageWarning.of(limit, NOW);

  // Then
  assert.equal(warning.detail, 'Usage limit 99% used.');
});

test('shows nothing once the limit has reset', () => {
  // Given
  const limit = { percent: 100, window: 'five_hour', resetsAt: NOW - 1 };

  // When
  const warning = UsageWarning.of(limit, NOW);

  // Then
  assert.equal(warning.shown, false);
});

test('says how long until the limit resets in minutes, hours and minutes, hours, or days', () => {
  // Given
  const left = [30_000, 40 * MINUTE, 135 * MINUTE, 180 * MINUTE, 4 * DAY + 5 * 60 * MINUTE];

  // When
  const resets = left.map((ms) => UsageWarning.of({ percent: 90, resetsAt: NOW + ms }, NOW).resets);

  // Then
  assert.deepEqual(resets, ['1m', '40m', '2h 15m', '3h', '4d']);
});
