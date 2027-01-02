// Tests for what the app hands ssh (sshArguments.main.ts), which is what keeps the user's own
// SSH out of it. npm test runs them.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { AppKey } from '../appKey.main.ts';
import { KnownHosts } from './knownHosts.main.ts';
import { SshArguments } from './sshArguments.main.ts';

const AT = { host: '203.0.113.7', port: 2222 };

test("hands ssh the app's key and nothing of the user's, trusting only the pinned keys", () => {
  // Given
  const folder = path.join('C:\\Users\\Some One\\AppData\\Roaming', 'floqix');

  // When
  const args = SshArguments.trustingPinned(folder, 'ubuntu', AT);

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
    '2222',
    '-l',
    'ubuntu',
    '203.0.113.7',
  ];
  assert.deepEqual(args, expected);
});

test("logs in the first time trusting the host key it's shown, in a known_hosts file of its own, and adds no other", () => {
  // Given
  const knownHosts = 'C:\\Users\\me\\AppData\\Roaming\\floqix\\ssh\\known_hosts.pairing-1';

  // When
  const args = SshArguments.trustingFirst('C:\\data', knownHosts, 'floqix', AT);

  // Then
  const options = args.filter((_, index) => args[index - 1] === '-o');
  assert.deepEqual(
    options.filter((option) => /^(StrictHostKeyChecking|UpdateHostKeys|UserKnownHostsFile|GlobalKnownHostsFile|BatchMode)=/.test(option)),
    [
      'BatchMode=yes',
      'StrictHostKeyChecking=accept-new',
      'UpdateHostKeys=no',
      'UserKnownHostsFile="C:/Users/me/AppData/Roaming/floqix/ssh/known_hosts.pairing-1"',
      'GlobalKnownHostsFile="C:/Users/me/AppData/Roaming/floqix/ssh/known_hosts.pairing-1"',
    ],
  );
});

test('doubles a % in a path, which ssh would read as a token', () => {
  // Given
  const folder = '/home/a%d';

  // When
  const args = SshArguments.trustingPinned(folder, 'ubuntu', AT);

  // Then
  const key = AppKey.keyFile(folder).replaceAll('\\', '/').replaceAll('%', '%%');
  assert.equal(args[args.indexOf('-i') + 1], key);
});
