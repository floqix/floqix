// Tests for the command Add a host gives you to run on an SSH host (sshHostCommand.ts), which
// runs floqix.com's script with the app's key and a pairing code. npm test runs them.
// host/scripts/checkSshHost.ts runs the script itself, as the command does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostLine } from '../../../../../../../../../lib/hostLine.ts';
import { SshHostCommand } from './sshHostCommand.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGq7c0lJx2pN8w4Zf3Yd9kQeVb1sTqHn5mR2aXoP6uLy floqix-app';
const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';

test("the command passes floqix.com's script the app's public key, and the pairing code through a pipe", () => {
  // Given
  const port = HostLine.DEFAULT_PORT;

  // When
  const command = SshHostCommand.of(KEY, CODE, port);

  // Then
  assert.equal(command, `echo ${CODE} | sudo sh -c "$(curl -fsSL https://floqix.com/host.sh)" floqix '${KEY}'`);
});

test("it ends in the port when it isn't 2222, which the SSH server listens on unless told another", () => {
  // Given
  const port = 2223;

  // When
  const command = SshHostCommand.of(KEY, CODE, port);

  // Then
  assert.equal(command, `echo ${CODE} | sudo sh -c "$(curl -fsSL https://floqix.com/host.sh)" floqix '${KEY}' 2223`);
});
