import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostInputs } from './hostInputs.main.ts';
import type { WriteHostInput } from './interfaces/WriteHostInput.main.ts';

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

test('says which text written to claude is a message to Claude', () => {
  // Given
  const inputs = new HostInputs();
  inputs.addData('hello\n', true);
  inputs.addData('stop\n');

  // When
  const unsent = inputs.takeUnsent();

  // Then
  assert.deepEqual(unsent, [
    { input: 1, data: 'hello\n', message: true },
    { input: 2, data: 'stop\n' },
  ]);
});

test('tells text written to claude from the end of what is written', () => {
  // Given
  const inputs = new HostInputs();
  inputs.addData('hello\n');
  inputs.addEnd();

  // When
  const written = inputs.takeUnsent().map(HostInputs.isWrite);

  // Then
  assert.deepEqual(written, [true, false]);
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

test('goes on from the inputs an app that ran before had made', () => {
  // Given
  const saved: WriteHostInput = { input: 3, data: 'third\n' };
  const inputs = new HostInputs(3, [saved]);
  inputs.addData('fourth\n');

  // When
  const unsent = inputs.takeUnsent();

  // Then
  assert.deepEqual(unsent, [
    { input: 3, data: 'third\n' },
    { input: 4, data: 'fourth\n' },
  ]);
});

test('an input comes after every one the host has, even those the app had not saved that it made', () => {
  // Given
  const inputs = new HostInputs(1);
  inputs.confirm(5);
  inputs.addData('sixth\n');

  // When
  const unsent = inputs.takeUnsent();

  // Then
  assert.deepEqual(unsent, [{ input: 6, data: 'sixth\n' }]);
});
