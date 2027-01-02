// Tests for what the app's command gives host-server setup (setupCommandInput.ts), the pairing
// code piped to it included.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SetupCommandInput } from './setupCommandInput.ts';
import { SetupProblem } from '../../host/setupProblem.ts';
import { ThrownError } from '../../test-helpers/thrownError.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';

test('takes the app’s key from before the folder to mount, if there’s one, in quotes or not', () => {
  // Given
  const given = [[KEY], KEY.split(' '), [KEY, '--mount', '/srv/data']];

  // When
  const keys = given.map(SetupCommandInput.keyOf);

  // Then
  assert.deepEqual(keys, [KEY, KEY, KEY]);
});

test('refuses an option it doesn’t know, as one from a newer app', () => {
  // Given
  const args = [KEY, '--network', 'host'];

  // When
  const reading = () => SetupCommandInput.keyOf(args);

  // Then
  assert.throws(reading, SetupProblem);
});

test('takes the folder to mount, its spaces kept, none when nothing comes after --mount, or nothing when it isn’t told', () => {
  // Given
  const given = [[KEY, '--mount', 'C:\\Users\\me\\My Code'], [KEY, '--mount', '/srv/my', 'data/'], [KEY, '--mount', ''], [KEY, '--mount'], [KEY]];

  // When
  const folders = given.map(SetupCommandInput.mountOf);

  // Then
  assert.deepEqual(folders, ['C:\\Users\\me\\My Code', '/srv/my data', '', '', undefined]);
});

test('refuses a folder to mount that isn’t given by an absolute path', () => {
  // Given
  const args = [KEY, '--mount', '~/data'];

  // When
  const reading = () => SetupCommandInput.mountOf(args);

  // Then
  assert.throws(reading, SetupProblem);
});

test('publishes the server on 2222 unless it’s told another port, or 0 for any', () => {
  // Given
  const texts = [undefined, '', '2223', '0'];

  // When
  const ports = texts.map(SetupCommandInput.portOf);

  // Then
  assert.deepEqual(ports, [2222, 2222, 2223, 0]);
});

test('refuses a port that isn’t one', () => {
  // Given
  const texts = ['abc', '-1', '70000', '22 22'];

  // When
  const refused = texts.filter((text) => ThrownError.of(() => SetupCommandInput.portOf(text)) instanceof SetupProblem);

  // Then
  assert.deepEqual(refused, texts);
});

test('takes the pairing code the command pipes it, its line’s end trimmed, or none when nothing’s piped', () => {
  // Given
  const piped = ['3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5\n', '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5\r\n', '', '\n'];

  // When
  const codes = piped.map(SetupCommandInput.codeOf);

  // Then
  assert.deepEqual(codes, ['3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5', '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5', undefined, undefined]);
});

test('refuses what’s piped to it that isn’t a pairing code', () => {
  // Given
  const piped = 'ssh-ed25519 AAAA… floqix-app\n';

  // When
  const reading = () => SetupCommandInput.codeOf(piped);

  // Then
  assert.throws(reading, SetupProblem);
});
