// Tests for the app's own SSH key and the hosts' keys it trusts (appKey.main.ts), and for
// what the app hands ssh (ssh.main.ts), which is what keeps the user's own SSH out of it.
// npm test runs them. Making the key runs the system's ssh-keygen, so those tests skip
// themselves where there's none.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { AppKey } from './appKey.main.ts';
import { HostLine, type HostTarget } from './hostLine.ts';
import { Ssh } from './ssh.main.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';
const OTHER = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIB5Zp0bW3dq1T8yH2nG4kV7rX9mQ6sLcJfE0aR1uYtNo';

// The host over SSH that line, as the app keeps it (see HostLine), says to reach. The tests
// give it only such lines, so it throws on any other, rather than hand on what isn't one.
function target(line: string): Extract<HostTarget, { kind: 'ssh' }> {
  const read = HostLine.read(line);
  if (!('kind' in read) || read.kind !== 'ssh') throw new Error(`${line} isn't a host's line to reach over SSH.`);
  return read;
}

// An app data folder of the test's own, whose name starts with prefix, removed once the
// test is over.
function dataFolder(t: TestContext, prefix: string) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

const hasKeygen = spawnSync('ssh-keygen', ['-?'], { windowsHide: true }).error === undefined;

test('makes the app its own ed25519 key', { skip: !hasKeygen && 'ssh-keygen is not installed' }, async (t) => {
  // Given
  const folder = dataFolder(t, 'floqix-key-');

  // When
  const key = await AppKey.publicKey(folder);

  // Then
  assert.match(key, /^ssh-ed25519 [A-Za-z0-9+/]+=* floqix-app$/);
});

test("generates the app's key in its data folder", { skip: !hasKeygen && 'ssh-keygen is not installed' }, async (t) => {
  // Given
  const folder = dataFolder(t, 'floqix-key-');

  // When
  await AppKey.publicKey(folder);

  // Then
  assert.ok(fs.existsSync(AppKey.keyFile(folder)));
});

test("generates the app's key once, and gives the same one after", { skip: !hasKeygen && 'ssh-keygen is not installed' }, async (t) => {
  // Given
  const folder = dataFolder(t, 'floqix-key-');
  const first = await AppKey.publicKey(folder);

  // When
  const again = await AppKey.publicKey(folder);

  // Then
  assert.equal(again, first);
});

test("trusts a host's key at its addresses, in place of any it had there, and keeps the other hosts'", async (t) => {
  // Given
  const folder = dataFolder(t, 'floqix-known-');
  const hosts = [`ubuntu@192.168.1.20,203.0.113.7 ${KEY}`, `pi@10.0.0.9:2222 ${KEY}`, `ubuntu@203.0.113.7 ${OTHER}`].map(target);

  // When
  for (const host of hosts) await AppKey.pin(folder, host);

  // Then
  const lines = fs.readFileSync(AppKey.knownHostsFile(folder), 'utf8').trim().split('\n');
  assert.deepEqual(lines, [`[10.0.0.9]:2222 ${KEY}`, `203.0.113.7 ${OTHER}`]);
});

test('knows the keys it trusts, each at its own address alone', async (t) => {
  // Given
  const folder = dataFolder(t, 'floqix-known-');
  await AppKey.pin(folder, target(`floqix@build-box ${KEY}`));
  const hosts = [`floqix@build-box ${KEY}`, `floqix@build-box ${OTHER}`, `floqix@build-box:2222 ${KEY}`].map(target);

  // When
  const trusted = await Promise.all(hosts.map((host) => AppKey.trusts(folder, host)));

  // Then
  assert.deepEqual(trusted, [true, false, false]);
});

test('knows a host it has a key for, whichever key that is', async (t) => {
  // Given
  const folder = dataFolder(t, 'floqix-known-');
  await AppKey.pin(folder, target(`floqix@build-box ${KEY}`));
  const hosts = [`floqix@build-box ${KEY}`, `floqix@build-box ${OTHER}`, `floqix@build-box:2222 ${KEY}`].map(target);

  // When
  const known = await Promise.all(hosts.map((host) => AppKey.knows(folder, host)));

  // Then
  assert.deepEqual(known, [true, true, false]);
});

test("hands ssh the app's key and nothing of the user's, trusting only the pinned keys", () => {
  // Given
  const folder = path.join('C:\\Users\\Some One\\AppData\\Roaming', 'floqix');

  // When
  const args = Ssh.args(folder, 'ubuntu', '203.0.113.7', 22);

  // Then
  const known = `"${AppKey.knownHostsFile(folder).replaceAll('\\', '/')}"`;
  const expected = [
    '-F',
    'none',
    '-T',
    '-i',
    AppKey.keyFile(folder).replaceAll('\\', '/'),
    '-o',
    'IdentitiesOnly=yes',
    '-o',
    'IdentityAgent=none',
    '-o',
    'BatchMode=yes',
    '-o',
    'StrictHostKeyChecking=yes',
    '-o',
    `UserKnownHostsFile=${known}`,
    '-o',
    `GlobalKnownHostsFile=${known}`,
    '-o',
    'ForwardAgent=no',
    '-o',
    'ForwardX11=no',
    '-o',
    'ClearAllForwardings=yes',
    '-o',
    'PermitLocalCommand=no',
    '-o',
    'ConnectTimeout=10',
    '-o',
    'ServerAliveInterval=15',
    '-o',
    'ServerAliveCountMax=3',
    '-p',
    '22',
    '-l',
    'ubuntu',
    '203.0.113.7',
  ];
  assert.deepEqual(args, expected);
});

test('has ssh trust only the host keys in the known_hosts file it is given', () => {
  // Given
  const knownHosts = '/home/me/known_hosts.setup';

  // When
  const args = Ssh.args('/home/me', 'ubuntu', '203.0.113.7', 22, knownHosts);

  // Then
  const trust = args.filter((arg) => /^(StrictHostKeyChecking|UserKnownHostsFile|GlobalKnownHostsFile)=/.test(arg));
  assert.deepEqual(trust, ['StrictHostKeyChecking=yes', `UserKnownHostsFile="${knownHosts}"`, `GlobalKnownHostsFile="${knownHosts}"`]);
});

test('doubles a % in a path, which ssh would read as a token', () => {
  // Given
  const folder = '/home/a%d';

  // When
  const args = Ssh.args(folder, 'ubuntu', '203.0.113.7', 22);

  // Then
  const key = AppKey.keyFile(folder).replaceAll('\\', '/').replaceAll('%', '%%');
  assert.equal(args[args.indexOf('-i') + 1], key);
});
