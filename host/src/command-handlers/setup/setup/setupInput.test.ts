// Tests for what the app's command gives host-server setup (setupInput.ts), the pairing code
// piped to it included.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SetupInput } from './setupInput.ts';
import { SetupProblem } from '../../../setupProblem.ts';
import { Testing } from '../../../testing.ts';

test('names the container floqix unless it’s told a name Docker would take, which goes in its volumes’ names', () => {
  // Given
  const texts = [undefined, '', 'floqix-check-a1b2c3-ssh'];

  // When
  const names = texts.map(SetupInput.containerNameOf);

  // Then
  assert.deepEqual(names, ['floqix', 'floqix', 'floqix-check-a1b2c3-ssh']);
});

test('refuses a name for the container that Docker wouldn’t take', () => {
  // Given
  const texts = ['/etc:/x', 'a:b', '-floqix', 'x', 'two words', '../up'];

  // When
  const refused = texts.filter((text) => Testing.failsWith(() => SetupInput.containerNameOf(text), SetupProblem));

  // Then
  assert.deepEqual(refused, texts);
});

test('publishes the server on 2222 unless it’s told another port, or 0 for any', () => {
  // Given
  const texts = [undefined, '', '2223', '0'];

  // When
  const ports = texts.map(SetupInput.portOf);

  // Then
  assert.deepEqual(ports, [2222, 2222, 2223, 0]);
});

test('refuses a port that isn’t one', () => {
  // Given
  const texts = ['abc', '-1', '70000', '22 22'];

  // When
  const refused = texts.filter((text) => Testing.failsWith(() => SetupInput.portOf(text), SetupProblem));

  // Then
  assert.deepEqual(refused, texts);
});

test('takes the pairing code the command pipes it, its line’s end trimmed, or none when nothing’s piped', () => {
  // Given
  const piped = ['3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5\n', '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5\r\n', '', '\n'];

  // When
  const codes = piped.map(SetupInput.codeOf);

  // Then
  assert.deepEqual(codes, ['3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5', '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5', null, null]);
});

test('refuses what’s piped to it that isn’t a pairing code', () => {
  // Given
  const piped = 'ssh-ed25519 AAAA… floqix-app\n';

  // When
  const reading = () => SetupInput.codeOf(piped);

  // Then
  assert.throws(reading, SetupProblem);
});
