// Tests for how Add a host reads what it's given to reach a host (hostLine.ts): localhost,
// or the line a host's snippet printed. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostLine } from './hostLine.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

test('reads localhost, 127.0.0.1 and ::1 as the container on this computer', () => {
  for (const text of ['localhost', ' LOCALHOST ', '127.0.0.1', '::1']) assert.deepEqual(HostLine.read(text), { kind: 'local' }, text);
});

test("reads a snippet's line: the user, its addresses, each on the container's port, and its key", () => {
  assert.deepEqual(HostLine.read(`claude@DESKTOP-4F2K9QZ:2222,203.0.113.7:2222 ${KEY}`), {
    kind: 'ssh',
    user: 'claude',
    addresses: [
      { host: 'DESKTOP-4F2K9QZ', port: 2222 },
      { host: '203.0.113.7', port: 2222 },
    ],
    hostKey: KEY,
  });
});

test("takes an address without a port as on SSH's own", () => {
  const target = HostLine.read(`ubuntu@192.168.1.20,203.0.113.7 ${KEY}`);
  assert.ok('kind' in target && target.kind === 'ssh');
  assert.deepEqual(target.addresses, [
    { host: '192.168.1.20', port: 22 },
    { host: '203.0.113.7', port: 22 },
  ]);
});

test('passes over an empty address, as when the snippet found no address on the internet', () => {
  const target = HostLine.read(`pedrum@192.168.1.20, ${KEY}`);
  assert.ok('kind' in target && target.kind === 'ssh');
  assert.deepEqual(target.addresses, [{ host: '192.168.1.20', port: 22 }]);
});

test('takes a port after an address, and IPv6 addresses bare or in brackets', () => {
  const target = HostLine.read(`tester@127.0.0.1:2222,[fe80::1]:2200,fe80::2,build-box.local ${KEY}`);
  assert.ok('kind' in target && target.kind === 'ssh');
  assert.deepEqual(target.addresses, [
    { host: '127.0.0.1', port: 2222 },
    { host: 'fe80::1', port: 2200 },
    { host: 'fe80::2', port: 22 },
    { host: 'build-box.local', port: 22 },
  ]);
  assert.equal(HostLine.knownHostsLine(target), `[127.0.0.1]:2222,[fe80::1]:2200,fe80::2,build-box.local ${KEY}`);
});

test('says what is missing or wrong', () => {
  assert.equal(HostLine.problemWith(''), 'Give localhost, or paste the line the snippet printed.');
  assert.equal(HostLine.problemWith('ubuntu@203.0.113.7'), 'Paste the whole line the snippet printed, with the key after the address.');
  assert.equal(HostLine.problemWith(`203.0.113.7 ${KEY}`), 'Give the user to sign in as before the address, such as claude@203.0.113.7:2222.');
  assert.equal(HostLine.problemWith(`ubuntu@ ${KEY}`), 'Give the address after the user, such as claude@203.0.113.7:2222.');
  assert.equal(HostLine.problemWith(`ubuntu@203.0.113.7:99999 ${KEY}`), "203.0.113.7:99999 isn't an address.");
  assert.equal(
    HostLine.problemWith('ubuntu@203.0.113.7 ssh-ed25519 not-base64!'),
    "That isn't a line the snippet printed. Copy it again, from the end of what it printed.",
  );
  assert.equal(HostLine.problemWith(`ubuntu@203.0.113.7 ${KEY} extra`), "That isn't a line the snippet printed. Copy it again, from the end of what it printed.");
});

test('never hands ssh a user or an address that it would take for an option', () => {
  assert.equal(HostLine.problemWith(`-oProxyCommand=calc@203.0.113.7 ${KEY}`), 'Give the user to sign in as before the address, such as claude@203.0.113.7:2222.');
  assert.equal(HostLine.problemWith(`ubuntu@-oProxyCommand=calc ${KEY}`), "-oProxyCommand=calc isn't an address.");
  assert.equal(HostLine.problemWith(`ubu;ntu@203.0.113.7 ${KEY}`), 'Give the user to sign in as before the address, such as claude@203.0.113.7:2222.');
});

test('names a host after its first address, or localhost', () => {
  const target = HostLine.read(`ubuntu@192.168.1.20,203.0.113.7 ${KEY}`);
  assert.ok('kind' in target);
  assert.equal(HostLine.nameOf(target), '192.168.1.20');
  assert.ok(target.kind === 'ssh');
  assert.equal(HostLine.addressesOf(target), '192.168.1.20 or 203.0.113.7');
  assert.equal(HostLine.nameOf({ kind: 'local' }), 'localhost');
});
