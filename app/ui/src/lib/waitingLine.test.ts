// Tests for the order a project's sessions wait their turn in (waitingLine.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WaitingLine } from './waitingLine.ts';

// The names of the sessions that wait, each since a time, with a message or with your answer, in
// the order they go.
function order(waits: { name: string; since: number; answered?: boolean }[]) {
  return WaitingLine.inOrder(waits.map(({ name, since, answered = false }) => ({ name, since, answered }))).map(({ name }) => name);
}

test('the first to join the line goes first', () => {
  // Given
  const waits = [{ name: 'third', since: 300 }, { name: 'first', since: 100 }, { name: 'second', since: 200 }];

  // When
  const names = order(waits);

  // Then
  assert.deepEqual(names, ['first', 'second', 'third']);
});

test('those with your answer go ahead of those with a message', () => {
  // Given
  const waits = [
    { name: 'message', since: 100 },
    { name: 'later answer', since: 400, answered: true },
    { name: 'answer', since: 300, answered: true },
  ];

  // When
  const names = order(waits);

  // Then
  assert.deepEqual(names, ['answer', 'later answer', 'message']);
});

test('those that joined the line at the same time stay in the order they were in', () => {
  // Given
  const waits = [{ name: 'upper', since: 100 }, { name: 'lower', since: 100 }];

  // When
  const names = order(waits);

  // Then
  assert.deepEqual(names, ['upper', 'lower']);
});
