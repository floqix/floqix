// Tests for the systemd service that host-server setup gives an SSH host (serviceSetup.ts).
// scripts/checkSshHost.ts runs setup itself, on hosts that run systemd.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ServiceSetup } from './serviceSetup.ts';

test("puts the version of the server's files and its port in the service's environment", () => {
  // Given
  const template = '[Unit]\nDescription=Server\n\n[Service]\nExecStart=server\n';

  // When
  const unit = ServiceSetup.unitOf(template, 'abc', 2300);

  // Then
  assert.equal(unit, '[Unit]\nDescription=Server\n\n[Service]\nEnvironment=HOST_SERVER_BUILD=abc HOST_SERVER_SSH_PORT=2300\nExecStart=server\n');
});

test('tells which port a service has its SSH server on', () => {
  // Given
  const unit = ServiceSetup.unitOf('[Service]\nExecStart=server\n', 'abc', 2300);

  // When
  const listens = [ServiceSetup.listensOn(unit, 2300), ServiceSetup.listensOn(unit, 230), ServiceSetup.listensOn(null, 2300)];

  // Then
  assert.deepEqual(listens, [true, false, false]);
});
