// Tests for the steps Claude has taken so far (stepList.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TextStep } from '../../../lib/bridge.ts';
import { StepList } from './stepList.ts';

const FIRST: TextStep = { type: 'text', id: 'first', text: 'Looking' };
const SECOND: TextStep = { type: 'text', id: 'second', text: 'Found it' };

test('a new step goes at the end', () => {
  // Given
  const steps = [FIRST];

  // When
  const now = StepList.withStep(steps, SECOND);

  // Then
  assert.deepEqual(now, [FIRST, SECOND]);
});

test('a step that changed takes the place it had', () => {
  // Given
  const steps = [FIRST, SECOND];
  const changed: TextStep = { type: 'text', id: 'first', text: 'Looking further' };

  // When
  const now = StepList.withStep(steps, changed);

  // Then
  assert.deepEqual(now, [changed, SECOND]);
});
