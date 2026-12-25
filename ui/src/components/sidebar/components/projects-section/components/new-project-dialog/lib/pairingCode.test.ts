// Tests for the one-time pairing codes (pairingCode.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PairingCode } from './pairingCode.ts';

test('makes a new pairing code each time: 16 random bytes, in hex', () => {
  // Given
  const hex = /^[0-9a-f]{32}$/;

  // When
  const made = [PairingCode.create(), PairingCode.create()];

  // Then
  const shapes = made.map((code) => hex.test(code));
  assert.deepEqual({ shapes, different: made[0] !== made[1] }, { shapes: [true, true], different: true });
});
