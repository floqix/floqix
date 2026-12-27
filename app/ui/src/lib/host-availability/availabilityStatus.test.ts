// Tests for how a host is, in the one word the app shows of it (availabilityStatus.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { HostHealthStatus, HostStatus } from '../bridge.ts';
import { AvailabilityStatus } from './availabilityStatus.ts';

test('a host the app is connected to is as it says it is', () => {
  // Given
  const healths: HostHealthStatus[] = ['healthy', 'unhealthy'];

  // When
  const statuses = healths.map((health) => AvailabilityStatus.of('connected', health, true));

  // Then
  assert.deepEqual(statuses, ['healthy', 'unhealthy']);
});

test("a host the app isn't connected to is offline, or connecting, whatever it said before", () => {
  // Given
  const connections: HostStatus[] = ['offline', 'connecting'];

  // When
  const statuses = connections.map((connection) => AvailabilityStatus.of(connection, 'healthy', true));

  // Then
  assert.deepEqual(statuses, ['offline', 'connecting']);
});

test("a host the app has just connected to is checking, until it has said how it is", () => {
  // Given
  // What the app knew of it may be from before it connected.
  const healths: (HostHealthStatus | undefined)[] = [undefined, 'connecting', 'offline'];

  // When
  const statuses = healths.map((health) => AvailabilityStatus.of('connected', health, true));

  // Then
  assert.deepEqual(statuses, ['checking', 'checking', 'checking']);
});

test("a host whose host server can't say how it is is connected while Claude can work there, and unhealthy while it can't", () => {
  // Given
  const canWork = [true, false];

  // When
  const statuses = canWork.map((each) => AvailabilityStatus.of('connected', 'unknown', each));

  // Then
  assert.deepEqual(statuses, ['connected', 'unhealthy']);
});

test("a host that says it's healthy is, though Claude's sign-in there was last found not to work", () => {
  // Given
  const canWork = false;

  // When
  const status = AvailabilityStatus.of('connected', 'healthy', canWork);

  // Then
  assert.equal(status, 'healthy');
});

test('the local machine is as it says it is, and checking until it has said so', () => {
  // Given
  const healths: (HostHealthStatus | undefined)[] = ['healthy', 'unhealthy', 'offline', 'connecting', undefined];

  // When
  const statuses = healths.map((health) => AvailabilityStatus.ofLocalMachine(health));

  // Then
  assert.deepEqual(statuses, ['healthy', 'unhealthy', 'offline', 'checking', 'checking']);
});
