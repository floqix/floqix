// Tests for a program kept running that answers each line written to it
// (answeringProcess.main.ts). They run Node as the program. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { AnsweringProcess } from './answeringProcess.main.ts';

// A program that answers each line it reads with a line of JSON: how many lines it has
// read, and the line. Before its first answer, it writes a line that isn't JSON.
const COUNTER = [
  "console.log('starting');",
  'let count = 0;',
  "require('node:readline').createInterface({ input: process.stdin }).on('line', (line) => console.log(JSON.stringify([++count, line])));",
].join(' ');

// A program that answers the first line it reads, with that line in JSON, and no other.
const ONE_ANSWER = "require('node:readline').createInterface({ input: process.stdin }).once('line', (line) => console.log(JSON.stringify(line)));";

// Waits until the program has been asked what it was just given to answer, as each question
// waits for the one before.
const asked = () => setImmediate();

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
  assert.equal(answer, undefined);
});

test('a program that was stopped answers nothing more', async () => {
  // Given
  const program = new AnsweringProcess<[number, string]>(process.execPath, ['-e', COUNTER]);
  await program.ask('first');
  program.stop();

  // When
  const answer = await program.ask('second');

  // Then
  assert.equal(answer, undefined);
});

test('the program may take over ten seconds to give its first answer, as it has to start first', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const program = new AnsweringProcess<[number, string]>(process.execPath, ['-e', COUNTER]);
  t.after(() => program.stop());

  // When
  const answer = program.ask('first');
  await asked();
  t.mock.timers.tick(20_000);

  // Then
  assert.deepEqual(await answer, [1, 'first']);
});

test('a program that has answered before is ended once it takes ten seconds to answer', async (t) => {
  // Given
  const program = new AnsweringProcess<string>(process.execPath, ['-e', ONE_ANSWER]);
  t.after(() => program.stop());
  await program.ask('first');
  t.mock.timers.enable({ apis: ['setTimeout'] });

  // When
  const answer = program.ask('second');
  await asked();
  t.mock.timers.tick(10_000);

  // Then
  assert.equal(await answer, undefined);
});
