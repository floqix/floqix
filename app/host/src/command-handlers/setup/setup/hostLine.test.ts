// Tests for the line that host-server setup prints for an app from before pairing
// (hostLine.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostLine } from './hostLine.ts';

const HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

test('takes the host’s name as an address when the app would', () => {
  // Given
  const names = ['DESKTOP-4F2K9QZ\r\n', 'my-mac.local'];

  // When
  const addresses = names.map(HostLine.nameOf);

  // Then
  assert.deepEqual(addresses, ['DESKTOP-4F2K9QZ', 'my-mac.local']);
});

test('takes no address from a host’s name the app wouldn’t take', () => {
  // Given
  const names = [undefined, '', '$(hostname)', 'my_pc', '-x', 'localhost', 'two words'];

  // When
  const addresses = names.map(HostLine.nameOf);

  // Then
  assert.deepEqual(addresses, names.map(() => undefined));
});

test('prints the line the app takes: the user, each address on the port, and the server’s key', () => {
  // Given
  const addresses = ['my-pc', '203.0.113.7'];

  // When
  const line = HostLine.textOf(addresses, 2222, HOST_KEY);

  // Then
  assert.equal(line, `claude@my-pc:2222,203.0.113.7:2222 ${HOST_KEY}`);
});

test('puts an IPv6 address in the line in brackets, before its port', () => {
  // Given
  const addresses = ['2001:db8::7'];

  // When
  const line = HostLine.textOf(addresses, 2223, HOST_KEY);

  // Then
  assert.equal(line, `claude@[2001:db8::7]:2223 ${HOST_KEY}`);
});
