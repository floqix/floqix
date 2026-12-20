// Tests for the app's own SSH key and the hosts' keys it trusts (appKey.main.ts), and for
// what the app hands ssh (ssh.main.ts), which is what keeps the user's own SSH out of it.
// npm test runs them. Making the key runs the system's ssh-keygen, so that test skips
// itself where there's none.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { AppKey } from './appKey.main.ts';
import { HostLine, type HostTarget } from './hostLine.ts';
import { Ssh } from './ssh.main.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';
const OTHER = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIB5Zp0bW3dq1T8yH2nG4kV7rX9mQ6sLcJfE0aR1uYtNo';

function target(line: string): Extract<HostTarget, { kind: 'ssh' }> {
  const read = HostLine.read(line);
  assert.ok('kind' in read && read.kind === 'ssh');
  return read;
}

const hasKeygen = spawnSync('ssh-keygen', ['-?'], { windowsHide: true }).error === undefined;

test('makes the app its own ed25519 key once, in its data folder', { skip: !hasKeygen && 'ssh-keygen is not installed' }, async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-key-'));
  try {
    const first = await AppKey.publicKey(folder);
    assert.match(first, /^ssh-ed25519 [A-Za-z0-9+/]+=* floqix-app$/);
    assert.ok(fs.existsSync(AppKey.keyFile(folder)));
    assert.equal(await AppKey.publicKey(folder), first);
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
});

test("trusts a host's key at its addresses, in place of any it had there, and keeps the other hosts'", async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-known-'));
  try {
    await AppKey.pin(folder, target(`ubuntu@192.168.1.20,203.0.113.7 ${KEY}`));
    await AppKey.pin(folder, target(`pi@10.0.0.9:2222 ${KEY}`));
    await AppKey.pin(folder, target(`ubuntu@203.0.113.7 ${OTHER}`));
    const lines = fs.readFileSync(AppKey.knownHostsFile(folder), 'utf8').trim().split('\n');
    assert.deepEqual(lines, [`[10.0.0.9]:2222 ${KEY}`, `203.0.113.7 ${OTHER}`]);
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
});

test("hands ssh the app's key and nothing of the user's, trusting only the pinned keys", () => {
  const folder = path.join('C:\\Users\\Some One\\AppData\\Roaming', 'floqix');
  const args = Ssh.args(folder, 'ubuntu', '203.0.113.7', 22);
  const options = args.filter((_, index) => args[index - 1] === '-o');
  assert.deepEqual(args.slice(0, 2), ['-F', 'none']);
  for (const option of [
    'IdentitiesOnly=yes',
    'IdentityAgent=none',
    'BatchMode=yes',
    'StrictHostKeyChecking=yes',
    'ForwardAgent=no',
    'ForwardX11=no',
    'ClearAllForwardings=yes',
    'PermitLocalCommand=no',
  ]) {
    assert.ok(options.includes(option), option);
  }
  const known = `"${AppKey.knownHostsFile(folder).replaceAll('\\', '/')}"`;
  assert.ok(options.includes(`UserKnownHostsFile=${known}`));
  assert.ok(options.includes(`GlobalKnownHostsFile=${known}`));
  assert.equal(args[args.indexOf('-i') + 1], AppKey.keyFile(folder).replaceAll('\\', '/'));
  assert.deepEqual(args.slice(-5), ['-p', '22', '-l', 'ubuntu', '203.0.113.7']);
  assert.ok(!args.includes('-A') && !args.includes('-t'));
});

test('doubles a % in a path, which ssh would read as a token', () => {
  const args = Ssh.args('/home/a%d', 'ubuntu', '203.0.113.7', 22);
  assert.equal(args[args.indexOf('-i') + 1], `${AppKey.keyFile('/home/a%d').replaceAll('\\', '/').replaceAll('%', '%%')}`);
});
