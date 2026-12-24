import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostInputs } from './hostInputs.main.ts';

test('gives each input a sequence number, from 1 in the order it was written, the end of them too', () => {
  // Given
  const inputs = new HostInputs();
  inputs.addData('hello\n');
  inputs.addEnd();

  // When
  const unsent = inputs.takeUnsent();

  // Then
  assert.deepEqual(unsent, [
    { input: 1, data: 'hello\n' },
    { input: 2, end: true },
  ]);
});

test('an input taken to send is not taken again on the same connection', () => {
  // Given
  const inputs = new HostInputs();
  inputs.addData('first\n');
  inputs.takeUnsent();
  inputs.addData('second\n');

  // When
  const unsent = inputs.takeUnsent();

  // Then
  assert.deepEqual(unsent, [{ input: 2, data: 'second\n' }]);
});

test('on a new connection, every input the host has not confirmed goes again', () => {
  // Given
  const inputs = new HostInputs();
  inputs.addData('first\n');
  inputs.addData('second\n');
  inputs.addData('third\n');
  inputs.takeUnsent();
  inputs.confirm(1);

  // When
  inputs.newConnection();
  const unsent = inputs.takeUnsent();

  // Then
  assert.deepEqual(unsent, [
    { input: 2, data: 'second\n' },
    { input: 3, data: 'third\n' },
  ]);
});
