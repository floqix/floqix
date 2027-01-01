// Tests for a run of a host's setup (setupRun.main.ts): what it tells of what the host says,
// and how it ends. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SetupRun } from './setupRun.main.ts';
import { ToldStates } from './toldStates.main.ts';

test('tells where the setup has got to once, however often the host says it', () => {
  // Given
  const told = new ToldStates<{ step: string; received?: number }>();
  const run = new SetupRun(told.add, new AbortController().signal);

  // When
  run.say({ step: 'download', received: 0 });
  run.say({ step: 'download', received: 0 });
  run.say({ step: 'download', received: 100 });

  // Then
  assert.deepEqual(told.all, [
    { step: 'download', received: 0 },
    { step: 'download', received: 100 },
  ]);
});

test('tells nothing more once it is ended', () => {
  // Given
  const told = new ToldStates<{ step: string }>();
  const ending = new AbortController();
  const run = new SetupRun(told.add, ending.signal);
  run.say({ step: 'start' });

  // When
  ending.abort();
  run.say({ step: 'connected' });

  // Then
  assert.deepEqual(told.all, [{ step: 'start' }]);
});

test('ends a wait at once as it is ended', async () => {
  // Given
  const ending = new AbortController();
  const run = new SetupRun(() => {}, ending.signal);

  // When
  const waiting = run.wait(60_000);
  ending.abort();

  // Then
  await assert.rejects(waiting, { name: 'AbortError' });
});
