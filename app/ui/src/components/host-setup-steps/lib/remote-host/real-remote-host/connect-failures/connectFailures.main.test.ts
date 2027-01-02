// Tests for how an attempt at connecting to a remote host failed (connectFailures.main.ts), by
// what ssh and the host server say. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PairingRequest } from '../../../../../../lib/bridge.ts';
import { DroppedOutcome } from '../../connect-outcome/droppedOutcome.main.ts';
import { FailedOutcome } from '../../connect-outcome/failedOutcome.main.ts';
import { RefusedOutcome } from '../../connect-outcome/refusedOutcome.main.ts';
import { ConnectFailures } from './connectFailures.main.ts';

const REQUEST: PairingRequest = { kind: 'container', address: 'my-pc', port: 2222, code: '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5' };

test("tells a host the command puts right, whose key or version isn't the app's any more, from a connection that dropped", () => {
  // Given
  const said = [
    'floqix@192.168.1.20: Permission denied (publickey).',
    "The app speaks version 2 of the container's protocol, and this container speaks 1: update the container.",
    'Connection closed by 192.168.1.20 port 2222',
    "The host server didn't answer.",
  ];

  // When
  const failures = said.map((each) => ConnectFailures.of(new Error(each), REQUEST));

  // Then
  assert.deepEqual(failures, [new RefusedOutcome(), new RefusedOutcome(), new DroppedOutcome(), new DroppedOutcome()]);
});

test('fails where only a newer app, or another address, helps', () => {
  // Given
  const said = ["The app speaks version 1 of the container's protocol, and this container speaks 2: update the app.", "This is an SSH host, not Floqix's container."];

  // When
  const problems = said.map((each) => {
    const failure = ConnectFailures.of(new Error(each), REQUEST);
    return failure instanceof FailedOutcome ? failure.problem.what : failure;
  });

  // Then
  assert.deepEqual(problems, ['The container on my-pc is from a newer version of Floqix.', 'my-pc on port 2222 is an SSH host, not a container.']);
});
