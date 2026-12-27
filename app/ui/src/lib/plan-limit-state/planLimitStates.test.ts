import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PlanLimitStates } from './planLimitStates.ts';

test('reached is the most pressing state, then credits, then nearing, then normal, as is text no state has', () => {
  // Given
  const texts = ['reached', 'credits', 'nearing', 'normal', 'unknown'];

  // When
  const pressing = texts.map((text) => PlanLimitStates.of(text).pressing);

  // Then
  assert.deepEqual(pressing, [3, 2, 1, 0, 0]);
});
