// Tests for how a host's setup shows how long a step took (setupTime.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SetupTime } from './setupTime.ts';

test('times are tenths of a second under 10s, seconds under a minute, then minutes and seconds', () => {
  // Given
  const seconds = [0.43, 12.4, 64];

  // When
  const times = seconds.map(SetupTime.format);

  // Then
  assert.deepEqual(times, ['0.4s', '12s', '1m 04s']);
});
