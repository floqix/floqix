// Tests for reading what's piped to a program (pipedInput.ts), as the app's snippet pipes
// host-server setup its pairing code.
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { PipedInput } from './pipedInput.ts';

// A program's input, which something piped text into and closed, as echo does.
function pipedWith(text: string) {
  const stream = new PassThrough();
  stream.end(text);
  return stream;
}

test('reads what was piped to the end', async () => {
  // Given
  const input = pipedWith('3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5\n');

  // When
  const read = await PipedInput.read(input);

  // Then
  assert.equal(read, '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5\n');
});

test('reads nothing when nothing was piped', async () => {
  // Given
  const input = pipedWith('');

  // When
  const read = await PipedInput.read(input);

  // Then
  assert.equal(read, '');
});

test('reads nothing from a terminal, without waiting for it', async () => {
  // Given
  const terminal = Object.assign(new PassThrough(), { isTTY: true });

  // When
  const read = await PipedInput.read(terminal);

  // Then
  assert.equal(read, '');
});
