// Tests for the systemd service that host-server setup gives an SSH host (sshHostSetup.ts).
// scripts/ssh-host/check.ts runs setup itself, on hosts that run systemd.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SshHostSetup } from './sshHostSetup.ts';

test("puts the version of the server's files and its port in the service's environment", () => {
  // Given
  const template = '[Unit]\nDescription=Server\n\n[Service]\nExecStart=server\n';

  // When
  const unit = SshHostSetup.unitOf(template, 'abc', 2300);

  // Then
  assert.equal(unit, '[Unit]\nDescription=Server\n\n[Service]\nEnvironment=HOST_SERVER_BUILD=abc HOST_SERVER_SSH_PORT=2300\nExecStart=server\n');
});

test('tells which port a service has its SSH server on', () => {
  // Given
  const unit = SshHostSetup.unitOf('[Service]\nExecStart=server\n', 'abc', 2300);

  // When
  const port = SshHostSetup.portOf(unit);

  // Then
  assert.equal(port, 2300);
});

test('has no port for a service that has no unit', () => {
  // Given
  const unit = undefined;

  // When
  const port = SshHostSetup.portOf(unit);

  // Then
  assert.equal(port, undefined);
});
