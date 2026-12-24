// Tests for what Add a container says while it waits for its container on a remote host
// (waitingWords.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RemoteHostView } from './RemoteHostView.ts';
import { WaitingWords } from './waitingWords.ts';

// A host at an address the app looks for its container at, where it has found found, with
// the command copied long enough ago to be overdue, or not.
function hostWith(found: Extract<RemoteHostView['setup'], { step: 'look' }>['found'], overdue = false): RemoteHostView {
  return { address: '192.168.1.20', port: '2222', setup: { step: 'look', found }, overdue };
}

test("the host is called by its address, without the brackets of an IPv6 one, or the host while there isn't one yet", () => {
  // Given
  const addresses = [' 192.168.1.20 ', '[fe80::1]', 'build box', ''];

  // When
  const names = addresses.map((address) => WaitingWords.nameOf({ address, port: '2222', overdue: false }));

  // Then
  assert.deepEqual(names, ['192.168.1.20', 'fe80::1', 'the host', 'the host']);
});

test('a port that accepts connections there, or refuses them, means the host is found', () => {
  // Given
  const found = ['looking', 'no-answer', 'unresolved', 'port-closed', 'unauthorized', 'code-expired'] as const;

  // When
  const said = found.map((each) => WaitingWords.lookup(hostWith(each)));

  // Then
  assert.deepEqual(said, ['looking', 'no-answer', 'unresolved', 'found', 'found', 'found']);
});

test('the host is found while the app pairs with its container, and once it has, and not known once something keeps it from going on', () => {
  // Given
  const setups = [{ step: 'pair' }, { step: 'connected', reach: 'floqix@192.168.1.20:2222 ssh-ed25519 AAAA' }, { step: 'failed', problem: { what: '', fix: '' } }] as const;

  // When
  const said = setups.map((setup) => WaitingWords.lookup({ address: '192.168.1.20', port: '2222', setup, overdue: false }));

  // Then
  assert.deepEqual(said, ['found', 'found', undefined]);
});

test('without an address, it asks for one', () => {
  // Given
  const empty = { address: '', port: '2222', overdue: false };

  // When
  const line = WaitingWords.line(empty);

  // Then
  assert.equal(line, "Enter the host's address, and the app starts looking for the container.");
});

test('with an address or a port that cannot be one, it waits for that to be put right', () => {
  // Given
  const wrong: RemoteHostView = { address: 'build box', port: '2222', problem: { field: 'address', text: "build box isn't a valid hostname or IP address." }, overdue: false };

  // When
  const line = WaitingWords.line(wrong);

  // Then
  assert.equal(line, 'The app starts looking for the container once the address and the port are valid.');
});

test('while the command may not have run yet, it says that the app connects by itself, whatever answers', () => {
  // Given
  const hosts = (['looking', 'no-answer', 'port-closed'] as const).map((found) => hostWith(found));

  // When
  const lines = hosts.map((each) => WaitingWords.line(each));

  // Then
  const waiting = "Waiting for the container. The app connects by itself once it's running.";
  assert.deepEqual(lines, [waiting, waiting, waiting]);
});

test('a hostname that does not resolve is said at once, as waiting will not change it', () => {
  // Given
  const unresolved: RemoteHostView = { address: 'build-box', port: '2222', setup: { step: 'look', found: 'unresolved' }, overdue: false };

  // When
  const line = WaitingWords.line(unresolved);

  // Then
  assert.equal(line, "Couldn't resolve the hostname build-box. Check the address.");
});

test("a server that hasn't authorized the app's key is what the command puts right, or something else on the port", () => {
  // Given
  const unauthorized = hostWith('unauthorized');

  // When
  const said = [WaitingWords.line(unauthorized), ...WaitingWords.checks(unauthorized)];

  // Then
  assert.deepEqual(said, [
    "192.168.1.20 answers on port 2222, but hasn't authorized the app's key yet. The command does that.",
    'If something else on the host is using port 2222, enter another port.',
  ]);
});

test('a container whose code has expired asks for the command to run again', () => {
  // Given
  const expired = hostWith('code-expired', true);

  // When
  const said = [WaitingWords.line(expired), ...WaitingWords.checks(expired)];

  // Then
  assert.deepEqual(said, ['The command ran more than 15 minutes ago, so its one-time pairing code has expired. Run it again.']);
});

test('nothing to check is said before the container is overdue', () => {
  // Given
  const hosts = (['looking', 'no-answer', 'port-closed', 'unresolved'] as const).map((found) => hostWith(found));

  // When
  const checks = hosts.map((each) => WaitingWords.checks(each));

  // Then
  assert.deepEqual(checks, [[], [], [], []]);
});

test('once it is overdue with no answer at all, the firewall and the address are what to check', () => {
  // Given
  const silent = hostWith('no-answer', true);

  // When
  const said = [WaitingWords.line(silent), ...WaitingWords.checks(silent)];

  // Then
  assert.deepEqual(said, [
    'Still no answer from 192.168.1.20. The app keeps trying.',
    'If the command is still running there, give it time.',
    "If it has finished, allow inbound connections on port 2222 in the host's firewall, such as its security group on AWS, and check the address.",
  ]);
});

test('once it is overdue on a host that is reachable, how the command ended is what to check', () => {
  // Given
  const reachable = hostWith('port-closed', true);

  // When
  const said = [WaitingWords.line(reachable), ...WaitingWords.checks(reachable)];

  // Then
  assert.deepEqual(said, [
    '192.168.1.20 is reachable, but nothing is listening on port 2222 yet. The app keeps trying.',
    'If the command is still running there, give it time: the first time, it downloads about 300 MB.',
    'If it has finished, check that it ended without an error.',
  ]);
});
