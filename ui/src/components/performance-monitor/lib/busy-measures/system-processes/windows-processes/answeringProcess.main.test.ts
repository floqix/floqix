// Tests for a program kept running that answers each line written to it
// (answeringProcess.main.ts). They run Node as the program. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AnsweringProcess } from './answeringProcess.main.ts';

// A program that answers each line it reads with a line of JSON: how many lines it has
// read, and the line. Before its first answer, it writes a line that isn't JSON.
const COUNTER = [
  "console.log('starting');",
  'let count = 0;',
  "require('node:readline').createInterface({ input: process.stdin }).on('line', (line) => console.log(JSON.stringify([++count, line])));",
].join(' ');

test("the program answers each question in turn, leaving out what it writes that isn't JSON", async (t) => {
  // Given
  const program = new AnsweringProcess<[number, string]>(process.execPath, ['-e', COUNTER]);
  t.after(() => program.stop());

  // When
  const answers = await Promise.all([program.ask('first'), program.ask('second')]);

  // Then
  assert.deepEqual(answers, [
    [1, 'first'],
    [2, 'second'],
  ]);
});

test('a program that has ended answers nothing', async () => {
  // Given
  const program = new AnsweringProcess<number>(process.execPath, ['-e', '']);

  // When
  const answer = await program.ask('anything');

  // Then
  assert.equal(answer, null);
});

test('a program that was stopped answers nothing more', async () => {
  // Given
  const program = new AnsweringProcess<[number, string]>(process.execPath, ['-e', COUNTER]);
  await program.ask('first');
  program.stop();

  // When
  const answer = await program.ask('second');

  // Then
  assert.equal(answer, null);
});
