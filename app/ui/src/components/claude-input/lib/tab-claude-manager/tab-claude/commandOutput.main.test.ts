// Tests for the last line of what a command in the background has printed (commandOutput.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CommandOutput } from './commandOutput.main.ts';

test('the last line is the last one that is not blank, without its colour codes', () => {
  // Given
  const outputs = ['> vite\n\n  \x1b[32m➜\x1b[39m  Local:   http://localhost:5173/\n\n', 'one\r\ntwo\r\n'];

  // When
  const lines = outputs.map(CommandOutput.lastLine);

  // Then
  assert.deepEqual(lines, ['➜  Local:   http://localhost:5173/', 'two']);
});

test('a line a progress bar rewrote shows its last state', () => {
  // Given
  const output = 'Downloading  10%\rDownloading  55%\rDownloading 100%\r';

  // When
  const line = CommandOutput.lastLine(output);

  // Then
  assert.equal(line, 'Downloading 100%');
});

test('nothing printed has no last line', () => {
  // Given
  const outputs = ['', '\n  \n'];

  // When
  const lines = outputs.map(CommandOutput.lastLine);

  // Then
  assert.deepEqual(lines, [undefined, undefined]);
});

test('a long line is truncated', () => {
  // Given
  const output = 'x'.repeat(500);

  // When
  const line = CommandOutput.lastLine(output);

  // Then
  assert.equal(line, `${'x'.repeat(300)}…`);
});
