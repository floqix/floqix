// Tests for how long each step of setting a host up took (stepTimes.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { StepTimes } from './stepTimes.ts';

test('a step seen to run and then finish took the time between', () => {
  // Given
  const times = new StepTimes();
  times.record([{ id: 'pull', state: 'running', title: 'Downloading' }], 1_000);

  // When
  times.record([{ id: 'pull', state: 'done', title: 'Downloaded' }], 13_500);

  // Then
  assert.equal(times.of('pull'), 12_500);
});

test('a step found done, never seen to run, has no time', () => {
  // Given
  const times = new StepTimes();

  // When
  times.record([{ id: 'pull', state: 'found', title: 'The container is already here' }], 1_000);

  // Then
  assert.equal(times.of('pull'), undefined);
});

test('a time is in seconds, then in minutes and seconds', () => {
  // Given
  const times = [400, 12_400, 65_000];

  // When
  const words = times.map((ms) => StepTimes.words(ms));

  // Then
  assert.deepEqual(words, ['0s', '12s', '1m 5s']);
});
