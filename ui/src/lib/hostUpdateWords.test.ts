// Tests for how the app says to update a host server that's too old (hostUpdateWords.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Host } from './bridge.ts';
import { HostUpdateWords } from './hostUpdateWords.ts';

const CONTAINER: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };

test('an SSH host is added again on the port it was added on', () => {
  // Given
  const host: Host = { ...CONTAINER, linux: { user: 'dev', port: 2201 } };

  // When
  const steps = HostUpdateWords.steps(host);

  // Then
  assert.equal(steps, 'To update it, wait until Claude is done there, then add the host again from New project, at the same address, on port 2201.');
});

test("an SSH host from before the app had an SSH server of its own there is added again on that server's port", () => {
  // Given
  const host: Host = { ...CONTAINER, linux: { user: 'dev', port: 22 } };

  // When
  const steps = HostUpdateWords.steps(host);

  // Then
  assert.equal(steps, 'To update it, wait until Claude is done there, then add the host again from New project, at the same address, on port 2222.');
});

test('a container is recreated from the latest image', () => {
  // Given
  const host = CONTAINER;

  // When
  const steps = HostUpdateWords.steps(host);

  // Then
  assert.equal(steps, 'To update it, recreate the container from the latest image.');
});
