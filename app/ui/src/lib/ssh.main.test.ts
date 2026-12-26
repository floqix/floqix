// Tests for what the app hands ssh (ssh.main.ts), which is what keeps the user's own SSH out
// of it. npm test runs them.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { AppKey } from './appKey.main.ts';
import { KnownHosts } from './knownHosts.main.ts';
import { Ssh } from './ssh.main.ts';

test("hands ssh the app's key and nothing of the user's, trusting only the pinned keys", () => {
  // Given
  const folder = path.join('C:\\Users\\Some One\\AppData\\Roaming', 'floqix');

  // When
  const args = Ssh.args(folder, 'ubuntu', '203.0.113.7', 22);

  // Then
  const known = `"${KnownHosts.file(folder).replaceAll('\\', '/')}"`;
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
