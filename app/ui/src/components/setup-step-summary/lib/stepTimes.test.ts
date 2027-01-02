// Tests for how long each step of setting a host up took (stepTimes.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SetupStep } from '../../../lib/interfaces/SetupStep.ts';
import { SetupStepStates } from '../../../lib/setup-step-state/setupStepStates.ts';
import { StepTimes } from './stepTimes.ts';

// A step, as it goes.
const PENDING: SetupStep = { id: 'pull', state: SetupStepStates.PENDING, title: 'Download' };
const RUNNING: SetupStep = { id: 'pull', state: SetupStepStates.RUNNING, title: 'Downloading' };
const DONE: SetupStep = { id: 'pull', state: SetupStepStates.DONE, title: 'Downloaded' };
const FOUND: SetupStep = { id: 'pull', state: SetupStepStates.FOUND, title: 'The container is already here' };

test('a step seen to run and then finish took the time between', () => {
  // Given
  const times = new StepTimes();
  times.record([RUNNING], 1_000);

  // When
  times.record([DONE], 13_500);

  // Then
  assert.equal(times.of(DONE), 12_500);
});

test('a step found done, never seen to run, has no time', () => {
  // Given
  const times = new StepTimes();

  // When
  times.record([FOUND], 1_000);

  // Then
  assert.equal(times.of(FOUND), undefined);
});

test("a step that's to run again has no time, from before it's noted that it starts over", () => {
  // Given
  const times = new StepTimes();
  times.record([RUNNING], 1_000);
  times.record([DONE], 13_500);

  // When
  const again = [times.of(PENDING), times.total([PENDING])];

  // Then
  assert.deepEqual(again, [undefined, undefined]);
});

test('a step that runs again takes the time of the second run alone', () => {
  // Given
  const times = new StepTimes();
  times.record([RUNNING], 1_000);
  times.record([DONE], 13_500);
  times.record([PENDING], 14_000);
  times.record([RUNNING], 20_000);

  // When
  times.record([DONE], 21_000);

  // Then
  assert.equal(times.of(DONE), 1_000);
});

test("a step that's done again without being seen to run has no time from before", () => {
  // Given
  const times = new StepTimes();
  times.record([RUNNING], 1_000);
  times.record([DONE], 13_500);
  times.record([PENDING], 14_000);

  // When
  times.record([DONE], 15_000);

  // Then
  assert.equal(times.of(DONE), undefined);
});

test('a time is in seconds, then in minutes and seconds', () => {
  // Given
  const times = [400, 12_400, 65_000];

  // When
  const words = times.map((ms) => StepTimes.words(ms));

  // Then
  assert.deepEqual(words, ['0s', '12s', '1m 5s']);
});
