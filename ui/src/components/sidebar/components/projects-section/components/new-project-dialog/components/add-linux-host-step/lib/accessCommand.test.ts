// Tests for the command Add a host has you run on the Linux host (accessCommand.ts), which
// authorizes the app there. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AccessCommand } from './accessCommand.ts';

test("the command passes floqix.com's script the app's public key, and the pairing code through a pipe", () => {
  // Given
  const key = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGq7c0lJx2pN8w4Zf3Yd9kQeVb1sTqHn5mR2aXoP6uLy floqix-app';

  // When
  const command = AccessCommand.of(key, '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5');

  // Then
  assert.equal(
    command,
    `echo 3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5 | sudo sh -c "$(curl -fsSL https://floqix.com/host.sh)" floqix 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGq7c0lJx2pN8w4Zf3Yd9kQeVb1sTqHn5mR2aXoP6uLy floqix-app'`,
  );
});

test('a new pairing code is 16 random bytes in hex', () => {
  // When
  const code = AccessCommand.newCode();

  // Then
  assert.match(code, /^[0-9a-f]{32}$/);
});
