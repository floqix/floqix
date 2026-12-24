// Tests for what Add a container says while it waits for its container on another computer
// (waitingWords.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RemoteComputer } from './RemoteComputer.ts';
import { WaitingWords } from './waitingWords.ts';

// A computer at an address the app looks for its container at, where it has found found,
// with the command copied long enough ago to be overdue, or not.
function computer(found: Extract<RemoteComputer['setup'], { step: 'look' }>['found'], overdue = false): RemoteComputer {
  return { address: '192.168.1.20', port: '2222', setup: { step: 'look', found }, overdue };
}

test("the computer is called by its address, without the brackets of an IPv6 one, or the other computer while there isn't one yet", () => {
  // Given
  const addresses = [' 192.168.1.20 ', '[fe80::1]', 'build box', ''];

  // When
  const names = addresses.map((address) => WaitingWords.nameOf({ address, port: '2222', overdue: false }));

  // Then
  assert.deepEqual(names, ['192.168.1.20', 'fe80::1', 'the other computer', 'the other computer']);
});

test('anything that takes connections there, or turns them down, means the computer is found', () => {
  // Given
  const found = ['looking', 'nothing', 'unknown', 'computer', 'stranger', 'lapsed'] as const;

  // When
  const said = found.map((each) => WaitingWords.found(computer(each)));

  // Then
  assert.deepEqual(said, ['looking', 'nothing', 'unknown', 'found', 'found', 'found']);
});

test('the computer is found while the app pairs with its container, and once it has, and not known once something keeps it from going on', () => {
  // Given
  const setups = [{ step: 'pair' }, { step: 'connected', reach: 'floqix@192.168.1.20:2222 ssh-ed25519 AAAA' }, { step: 'failed', problem: { what: '', fix: '' } }] as const;

  // When
  const said = setups.map((setup) => WaitingWords.found({ address: '192.168.1.20', port: '2222', setup, overdue: false }));

  // Then
  assert.deepEqual(said, ['found', 'found', undefined]);
});

test('without an address, it asks for one', () => {
  // Given
  const empty = { address: '', port: '2222', overdue: false };

  // When
  const line = WaitingWords.line(empty);

  // Then
  assert.equal(line, "Give the computer's address, and the app starts looking for it.");
});

test('with an address or a port that cannot be one, it waits for that to be put right', () => {
  // Given
  const wrong: RemoteComputer = { address: 'build box', port: '2222', problem: { field: 'address', text: "build box isn't an address." }, overdue: false };

  // When
  const line = WaitingWords.line(wrong);

  // Then
  assert.equal(line, 'The app starts looking for the container once the address and the port are right.');
});

test('while the command may not have run yet, it says that the app connects by itself, whatever answers', () => {
  // Given
  const computers = (['looking', 'nothing', 'computer'] as const).map((found) => computer(found));

  // When
  const lines = computers.map((each) => WaitingWords.line(each));

  // Then
  const waiting = "Waiting for the container. The app connects by itself once it's running.";
  assert.deepEqual(lines, [waiting, waiting, waiting]);
});

test('a name the network has no computer for is said at once, as waiting will not change it', () => {
  // Given
  const unknown: RemoteComputer = { address: 'build-box', port: '2222', setup: { step: 'look', found: 'unknown' }, overdue: false };

  // When
  const line = WaitingWords.line(unknown);

  // Then
  assert.equal(line, "There's no computer called build-box on this network. Check the address.");
});

test('something that turns the app away is what the command puts right, or something else on the port', () => {
  // Given
  const stranger = computer('stranger');

  // When
  const said = [WaitingWords.line(stranger), ...WaitingWords.checks(stranger)];

  // Then
  assert.deepEqual(said, [
    "192.168.1.20 answers on port 2222, but doesn't let this app in yet. Running the command there does that.",
    'If something else there uses port 2222, give the app another port.',
  ]);
});

test('a container whose code has lapsed asks for the command to run again', () => {
  // Given
  const lapsed = computer('lapsed', true);

  // When
  const said = [WaitingWords.line(lapsed), ...WaitingWords.checks(lapsed)];

  // Then
  assert.deepEqual(said, ['The command ran more than 15 minutes ago, so its one-time code has lapsed. Run it there again.']);
});

test('nothing to check is said before the container is overdue', () => {
  // Given
  const computers = (['looking', 'nothing', 'computer', 'unknown'] as const).map((found) => computer(found));

  // When
  const checks = computers.map((each) => WaitingWords.checks(each));

  // Then
  assert.deepEqual(checks, [[], [], [], []]);
});

test('once it is overdue with no answer at all, the firewall and the address are what to check', () => {
  // Given
  const silent = computer('nothing', true);

  // When
  const said = [WaitingWords.line(silent), ...WaitingWords.checks(silent)];

  // Then
  assert.deepEqual(said, [
    'Still no answer from 192.168.1.20. The app keeps trying.',
    'If the command is still running there, give it time.',
    "If it has finished, let port 2222 in through that computer's firewall, such as its security group on AWS, and check the address.",
  ]);
});

test('once it is overdue on a computer that answers, how the command ended is what to check', () => {
  // Given
  const answering = computer('computer', true);

  // When
  const said = [WaitingWords.line(answering), ...WaitingWords.checks(answering)];

  // Then
  assert.deepEqual(said, [
    '192.168.1.20 answers, but nothing is on port 2222 yet. The app keeps trying.',
    'If the command is still running there, give it time: the first time, it downloads about 300 MB.',
    'If it has finished, check that it ended without an error.',
  ]);
});
