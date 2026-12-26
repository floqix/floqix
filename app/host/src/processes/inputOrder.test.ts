import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InputOrder } from './inputOrder.ts';

// Has the inputs with these sequence numbers ready to write, in this order, and gives those
// that were written, in the order they were.
function writtenOf(inputs: number[]) {
  const order = new InputOrder();
  const written: number[] = [];
  for (const input of inputs) order.inTurn(input, () => written.push(input));
  return written;
}

test('writes an input at once when all before it are written', () => {
  // Given
  const inputs = [1, 2, 3];

  // When
  const written = writtenOf(inputs);

  // Then
  assert.deepEqual(written, [1, 2, 3]);
});

test('holds back the inputs after one that isn’t ready', () => {
  // Given
  const inputs = [1, 3, 4];

  // When
  const written = writtenOf(inputs);

  // Then
  assert.deepEqual(written, [1]);
});

test('writes what it held back, in order, once the one before is ready', () => {
  // Given
  const inputs = [3, 2, 4, 1, 5];

  // When
  const written = writtenOf(inputs);

  // Then
  assert.deepEqual(written, [1, 2, 3, 4, 5]);
});
