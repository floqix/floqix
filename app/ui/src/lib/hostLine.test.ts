// Tests for how the app reads and writes the line that says how to reach a host
// (hostLine.ts): localhost, or the user, addresses and SSH key of a container on a remote
// host. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostLine, type HostTarget } from './hostLine.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

// The host that `ubuntu@192.168.1.20,203.0.113.7 ${KEY}` says to reach, as read() reads
// it (see "takes an address without a port as on SSH's own").
function twoAddresses(): Extract<HostTarget, { kind: 'ssh' }> {
  return {
    kind: 'ssh',
    user: 'ubuntu',
    addresses: [
      { host: '192.168.1.20', port: 22 },
      { host: '203.0.113.7', port: 22 },
    ],
    hostKey: KEY,
  };
}

test('reads localhost, 127.0.0.1 and ::1 as the container on the local machine', () => {
  // Given
  const texts = ['localhost', ' LOCALHOST ', '127.0.0.1', '::1'];

  // When
  const targets = texts.map((text) => HostLine.read(text));

  // Then
  const local = { kind: 'local' };
  assert.deepEqual(targets, [local, local, local, local]);
});

test("takes localhost, 127.0.0.1 and ::1, typed as a host's address, as the local machine's, and no other", () => {
  // Given
  const typed = ['localhost', ' LocalHost ', '127.0.0.1', '::1', '[::1]', '', 'build-box', '192.168.1.20', '127.0.0.10', 'localhost.example.com'];

  // When
  const local = typed.filter((text) => HostLine.isLocalMachine(text));

  // Then
  assert.deepEqual(local, ['localhost', ' LocalHost ', '127.0.0.1', '::1', '[::1]']);
});

test("reads a container's line: the user, its addresses, each on the container's port, and its key", () => {
  // Given
  const line = `claude@DESKTOP-4F2K9QZ:2222,203.0.113.7:2222 ${KEY}`;

  // When
  const target = HostLine.read(line);

  // Then
  const expected = {
    kind: 'ssh',
    user: 'claude',
    addresses: [
      { host: 'DESKTOP-4F2K9QZ', port: 2222 },
      { host: '203.0.113.7', port: 2222 },
    ],
    hostKey: KEY,
  };
  assert.deepEqual(target, expected);
});

test("takes an address without a port as on SSH's own", () => {
  // Given
  const line = `ubuntu@192.168.1.20,203.0.113.7 ${KEY}`;

  // When
  const target = HostLine.read(line);

  // Then
  const expected = {
    kind: 'ssh',
    user: 'ubuntu',
    addresses: [
      { host: '192.168.1.20', port: 22 },
      { host: '203.0.113.7', port: 22 },
    ],
    hostKey: KEY,
  };
  assert.deepEqual(target, expected);
});

test('passes over an empty address, as when an older container found no address on the internet', () => {
  // Given
  const line = `pedrum@192.168.1.20, ${KEY}`;

  // When
  const target = HostLine.read(line);

  // Then
  const expected = { kind: 'ssh', user: 'pedrum', addresses: [{ host: '192.168.1.20', port: 22 }], hostKey: KEY };
  assert.deepEqual(target, expected);
});

test('takes a port after an address, and IPv6 addresses bare or in brackets', () => {
  // Given
  const line = `tester@127.0.0.1:2222,[fe80::1]:2200,fe80::2,build-box.local ${KEY}`;

  // When
  const target = HostLine.read(line);

  // Then
  const expected = {
    kind: 'ssh',
    user: 'tester',
    addresses: [
      { host: '127.0.0.1', port: 2222 },
      { host: 'fe80::1', port: 2200 },
      { host: 'fe80::2', port: 22 },
      { host: 'build-box.local', port: 22 },
    ],
    hostKey: KEY,
  };
  assert.deepEqual(target, expected);
});

test("writes a host's known_hosts line as ssh does: an address alone on SSH's port, and [address]:port on another", () => {
  // Given
  // The host that the line in "takes a port after an address, and IPv6 addresses bare or
  // in brackets" says to reach.
  const target: Extract<HostTarget, { kind: 'ssh' }> = {
    kind: 'ssh',
    user: 'tester',
    addresses: [
      { host: '127.0.0.1', port: 2222 },
      { host: 'fe80::1', port: 2200 },
      { host: 'fe80::2', port: 22 },
      { host: 'build-box.local', port: 22 },
    ],
    hostKey: KEY,
  };

  // When
  const line = HostLine.knownHostsLine(target);

  // Then
  assert.equal(line, `[127.0.0.1]:2222,[fe80::1]:2200,fe80::2,build-box.local ${KEY}`);
});

test('says what is missing or wrong', () => {
  // Given
  // A line, and what's wrong with it.
  const cases: [string, HostTarget | { problem: string }][] = [
    ['', { problem: "It doesn't have an SSH key after the address." }],
    ['ubuntu@203.0.113.7', { problem: "It doesn't have an SSH key after the address." }],
    [`203.0.113.7 ${KEY}`, { problem: "It doesn't have a user to log in as before the address." }],
    [`ubuntu@ ${KEY}`, { problem: "It doesn't have an address after the user." }],
    [`ubuntu@203.0.113.7:99999 ${KEY}`, { problem: "203.0.113.7:99999 isn't an address." }],
    ['ubuntu@203.0.113.7 ssh-ed25519 not-base64!', { problem: "It doesn't have an SSH key after the address." }],
    [`ubuntu@203.0.113.7 ${KEY} extra`, { problem: "It doesn't have an SSH key after the address." }],
  ];

  // When
  const said = cases.map(([text]) => [text, HostLine.read(text)]);

  // Then
  assert.deepEqual(said, cases);
});

test('never hands ssh a user or an address that it would take for an option', () => {
  // Given
  // A line, and what's wrong with it.
  const cases: [string, HostTarget | { problem: string }][] = [
    [`-oProxyCommand=calc@203.0.113.7 ${KEY}`, { problem: "It doesn't have a user to log in as before the address." }],
    [`ubuntu@-oProxyCommand=calc ${KEY}`, { problem: "-oProxyCommand=calc isn't an address." }],
    [`ubu;ntu@203.0.113.7 ${KEY}`, { problem: "It doesn't have a user to log in as before the address." }],
  ];

  // When
  const said = cases.map(([text]) => [text, HostLine.read(text)]);

  // Then
  assert.deepEqual(said, cases);
});

test("gives a host's addresses, for saying where something went wrong", () => {
  // Given
  const target = twoAddresses();

  // When
  const addresses = HostLine.addressesOf(target);

  // Then
  assert.equal(addresses, '192.168.1.20 or 203.0.113.7');
});

test('takes two lines to reach the same container when they share an address and its port, or are both of the local machine', () => {
  // Given
  const newKey = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIEcVwJ4o0o1kGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0c';
  const lines: [string, string][] = [
    ['localhost', '127.0.0.1'],
    [`claude@my-pc:2222 ${KEY}`, `claude@MY-PC:2222 ${newKey}`],
    [`claude@my-pc:2222,203.0.113.7:2222 ${KEY}`, `claude@203.0.113.7:2222 ${KEY}`],
    [`claude@my-pc:2222 ${KEY}`, `claude@my-pc:2223 ${KEY}`],
    [`claude@my-pc:2222 ${KEY}`, 'localhost'],
    ['', ''],
  ];

  // When
  const same = lines.map(([line, other]) => HostLine.reachSame(line, other));

  // Then
  assert.deepEqual(same, [true, true, true, false, false, false]);
});

test('says whether a line reaches its host at an address and a port, any of them for a host with several', () => {
  // Given
  const line = `claude@Build-Box:2222,203.0.113.7:2200 ${KEY}`;
  const places: [string, number][] = [['build-box', 2222], ['203.0.113.7', 2200], ['build-box', 2200], ['192.168.1.20', 2222]];

  // When
  const at = places.map(([address, port]) => HostLine.isAt(line, address, port));

  // Then
  assert.deepEqual(at, [true, true, false, false]);
});

test("says that the container on the local machine is at that machine's own addresses, on the usual port", () => {
  // Given
  const places: [string, number][] = [['localhost', 2222], ['127.0.0.1', 2222], ['localhost', 2223], ['build-box', 2222]];

  // When
  const at = places.map(([address, port]) => HostLine.isAt('localhost', address, port));

  // Then
  assert.deepEqual(at, [true, true, false, false]);
});

test("takes a new host's address alone: a hostname, an IPv4 address, or an IPv6 one, bare or in brackets", () => {
  // Given
  const typed = [' my-pc ', '203.0.113.7', 'build.example.com', '2001:db8::7', '[2001:db8::7]', 'fe80::1%eth0'];

  // When
  const hosts = typed.map((text) => HostLine.hostOf(text));

  // Then
  assert.deepEqual(hosts, ['my-pc', '203.0.113.7', 'build.example.com', '2001:db8::7', '2001:db8::7', 'fe80::1%eth0']);
});

test("takes nothing else as a new host's address: no port, user or option, and nothing empty", () => {
  // Given
  const typed = ['', '  ', 'my-pc:2222', 'claude@my-pc', '-oProxyCommand=calc', 'my pc', '[my-pc]'];

  // When
  const hosts = typed.map((text) => HostLine.hostOf(text));

  // Then
  assert.deepEqual(
    hosts,
    typed.map(() => null),
  );
});

test('takes a port from 1 to 65535, in digits alone', () => {
  // Given
  const typed = ['2222', ' 22 ', '1', '65535', '0', '65536', '22.5', '-22', 'ssh', ''];

  // When
  const ports = typed.map((text) => HostLine.portOf(text));

  // Then
  assert.deepEqual(ports, [2222, 22, 1, 65535, null, null, null, null, null, null]);
});

test('writes the line that reaches a host as it reads one, with an IPv6 address in brackets', () => {
  // Given
  const target: Extract<HostTarget, { kind: 'ssh' }> = {
    kind: 'ssh',
    user: 'claude',
    addresses: [
      { host: 'my-pc', port: 2222 },
      { host: '2001:db8::7', port: 2223 },
    ],
    hostKey: KEY,
  };

  // When
  const line = HostLine.lineOf(target);

  // Then
  assert.deepEqual({ line, read: HostLine.read(line) }, { line: `claude@my-pc:2222,[2001:db8::7]:2223 ${KEY}`, read: target });
});
