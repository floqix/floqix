// Tests for reading what a command in the background has printed (CommandOutput in
// commandOutput.main.ts): claude's answer to get_task_output, written as claude 2.1.332
// describes it, and the last line of what was printed. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CommandOutput } from './commandOutput.main.ts';
import type { ControlResponse } from '../../../../lib/claude-client/interfaces/ControlResponse.main.ts';

test("claude's answer gives the end of the output, how much was printed and whether it's cut", () => {
  // Given
  const response: ControlResponse = { subtype: 'success', request_id: 'output-1', response: { output: 'ready in 812 ms\n', total_bytes: 12_400, truncated: true } };

  // When
  const answer = CommandOutput.of(response);

  // Then
  assert.deepEqual(answer, { output: 'ready in 812 ms\n', totalBytes: 12_400, truncated: true });
});

test("an answer without its size counts what it gave, and one that isn't cut says so", () => {
  // Given
  const response: ControlResponse = { subtype: 'success', response: { output: 'hello\n' } };

  // When
  const answer = CommandOutput.of(response);

  // Then
  assert.deepEqual(answer, { output: 'hello\n', totalBytes: 6, truncated: false });
});

test("claude saying it couldn't, or answering without output, gives why", () => {
  // Given
  const responses: ControlResponse[] = [
    { subtype: 'error', error: 'No such task: b2gojv064' },
    { subtype: 'success', response: {} },
  ];

  // When
  const answers = responses.map(CommandOutput.of);

  // Then
  assert.deepEqual(answers, [{ error: 'No such task: b2gojv064' }, { error: "Claude couldn't read the command's output." }]);
});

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
