// Tests for a model and effort level picked in a chat, once one of claude's own commands has
// switched the chat's claude (switchedPick.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SwitchedPick } from './switchedPick.ts';

const TO_MAX = { id: 'to-max', from: { effort: 'high' }, to: { effort: 'max' } };
const TO_SONNET = { id: 'to-sonnet', from: { effort: 'max' }, to: { model: 'sonnet', effort: 'max' } };

test('a pick takes the effort level that a command switched to, and keeps the model picked since', () => {
  // Given
  const pick = { model: 'opus', effort: 'high' };

  // When
  const switched = SwitchedPick.of(pick, TO_MAX);

  // Then
  assert.deepEqual(switched, { model: 'opus', effort: 'max', afterSwitch: 'to-max' });
});

test('an effort level picked since the command was sent stays', () => {
  // Given
  const pick = { effort: 'low' };

  // When
  const switched = SwitchedPick.of(pick, TO_MAX);

  // Then
  assert.deepEqual(switched, { model: undefined, effort: 'low', afterSwitch: 'to-max' });
});

test('a pick from before several switches follows them all, in order', () => {
  // Given
  const pick = { effort: 'high' };

  // When
  const switched = SwitchedPick.afterAll(pick, [TO_MAX, TO_SONNET]);

  // Then
  assert.deepEqual(switched, { model: 'sonnet', effort: 'max', afterSwitch: 'to-sonnet' });
});

test('a level from before a switch, picked again after it, stays, as only later switches change it', () => {
  // Given
  const pick = { effort: 'high', afterSwitch: 'to-max' };

  // When
  const switched = SwitchedPick.afterAll(pick, [TO_MAX, TO_SONNET]);

  // Then
  assert.deepEqual(switched, { model: 'sonnet', effort: 'high', afterSwitch: 'to-sonnet' });
});
