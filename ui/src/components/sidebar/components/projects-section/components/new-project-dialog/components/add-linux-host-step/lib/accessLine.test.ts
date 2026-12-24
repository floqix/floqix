// Tests for the line Add a host has you run on a Linux computer (accessLine.ts), which lets
// the app in over SSH and leaves the pairing code. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AccessLine } from './accessLine.ts';

test("the line lets the app's key in, restricted, and leaves the pairing code", () => {
  // Given
  const key = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGq7c0lJx2pN8w4Zf3Yd9kQeVb1sTqHn5mR2aXoP6uLy floqix-app';

  // When
  const line = AccessLine.of(key, '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5');

  // Then
  assert.equal(
    line,
    "umask 077; mkdir -p ~/.ssh ~/.floqix; echo 'restrict ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGq7c0lJx2pN8w4Zf3Yd9kQeVb1sTqHn5mR2aXoP6uLy floqix-app' >> ~/.ssh/authorized_keys; echo 3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5 > ~/.floqix/pairing",
  );
});

test('a new pairing code is 16 random bytes in hex', () => {
  // When
  const code = AccessLine.newCode();

  // Then
  assert.match(code, /^[0-9a-f]{32}$/);
});
