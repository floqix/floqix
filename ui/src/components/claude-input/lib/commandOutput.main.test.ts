// Tests for reading what a command in the background has printed (CommandOutput in
// commandOutput.main.ts): claude's answer to get_task_output, written as claude 2.1.332
// describes it, and the last line of what was printed. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CommandOutput } from './commandOutput.main.ts';

test("claude's answer gives the end of the output, how much was printed and whether it's cut", () => {
  const answer = CommandOutput.of({ subtype: 'success', request_id: 'output-1', response: { output: 'ready in 812 ms\n', total_bytes: 12_400, truncated: true } });
  assert.deepEqual(answer, { output: 'ready in 812 ms\n', totalBytes: 12_400, truncated: true });
});

test("an answer without its size counts what it gave, and one that isn't cut says so", () => {
  assert.deepEqual(CommandOutput.of({ subtype: 'success', response: { output: 'hello\n' } }), { output: 'hello\n', totalBytes: 6, truncated: false });
});

test("claude saying it couldn't, or answering without output, gives why", () => {
  assert.deepEqual(CommandOutput.of({ subtype: 'error', error: 'No such task: b2gojv064' }), { error: 'No such task: b2gojv064' });
  assert.deepEqual(CommandOutput.of({ subtype: 'success', response: {} }), { error: "Claude couldn't read the command's output." });
});

test('the last line is the last one that is not blank, without its colour codes', () => {
  assert.equal(CommandOutput.lastLine('> vite\n\n  \x1b[32m➜\x1b[39m  Local:   http://localhost:5173/\n\n'), '➜  Local:   http://localhost:5173/');
  assert.equal(CommandOutput.lastLine('one\r\ntwo\r\n'), 'two');
});

test('a line a progress bar rewrote shows its last state', () => {
  assert.equal(CommandOutput.lastLine('Downloading  10%\rDownloading  55%\rDownloading 100%\r'), 'Downloading 100%');
});

test('nothing printed has no last line, and a long line is cut short', () => {
  assert.equal(CommandOutput.lastLine(''), undefined);
  assert.equal(CommandOutput.lastLine('\n  \n'), undefined);
  const line = CommandOutput.lastLine('x'.repeat(500));
  assert.equal(line?.length, 301);
  assert.ok(line?.endsWith('…'));
});
