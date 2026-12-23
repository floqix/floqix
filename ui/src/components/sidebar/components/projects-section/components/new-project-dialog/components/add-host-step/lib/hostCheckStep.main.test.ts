// Tests for a step of Add a container's check while it's under way
// (hostCheckStep.main.ts): that it ends once, and lets go of what it started as it ends.
// How a check's steps end when they pass, fail or are stopped is in
// hostCheck.main.test.ts. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostCheckStep } from './hostCheckStep.main.ts';

// What a step ends with when nothing answers in time, as HostCheck says it.
const LATE = { what: 'Nothing answered at 192.168.1.20.', fix: "Check that it's on." };

// A step whose time never runs out while a test runs.
const LONG_MS = 60_000;

test('ends once, with what ended it first', async () => {
  // Given
  const step = new HostCheckStep('test-once', LONG_MS, LATE, () => {});
  step.end(null);

  // When
  step.end({ what: "The app's container on this computer didn't answer.", fix: '' });
  const problem = await step.result();

  // Then
  assert.equal(problem, null);
});

test('lets go of what it started as it ends', () => {
  // Given
  let letGo = false;
  const step = new HostCheckStep('test-let-go', LONG_MS, LATE, () => {
    letGo = true;
  });

  // When
  step.end(null);

  // Then
  assert.equal(letGo, true);
});

test('ends with what it was given for running out of time, once it has', async () => {
  // Given
  const step = new HostCheckStep('test-late', 10, LATE, () => {});

  // When
  const problem = await step.result();

  // Then
  assert.deepEqual(problem, LATE);
});
