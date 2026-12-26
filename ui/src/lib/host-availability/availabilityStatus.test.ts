// Tests for the status that says whether Claude can work on a host (availabilityStatus.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { HostStatus } from '../bridge.ts';
import { AvailabilityStatus } from './availabilityStatus.ts';

test("a host is offline while the app can't reach it, and while Claude can't work there", () => {
  // Given
  const cases: [HostStatus, boolean][] = [
    ['connected', true],
    ['connected', false],
    ['connecting', true],
    ['connecting', false],
    ['offline', true],
    ['offline', false],
  ];

  // When
  const statuses = cases.map(([connection, canWork]) => AvailabilityStatus.of(connection, canWork));

  // Then
  assert.deepEqual(statuses, ['connected', 'offline', 'connecting', 'connecting', 'offline', 'offline']);
});
