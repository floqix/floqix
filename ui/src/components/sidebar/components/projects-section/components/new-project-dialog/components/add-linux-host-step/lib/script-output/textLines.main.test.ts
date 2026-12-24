// Tests for reading text a line at a time as it comes (textLines.main.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TextLines } from './textLines.main.ts';

test('a line that comes in pieces is read once its end has come', () => {
  // Given
  const lines = new TextLines();

  // When
  const read = ['Do', 'ne\nNext', ' one\r\n'].map((text) => lines.read(text));

  // Then
  assert.deepEqual(read, [[], ['Done'], ['Next one']]);
});

test('a carriage return ends a line, as a progress bar draws itself again after one', () => {
  // Given
  const lines = new TextLines();

  // When
  const read = lines.read('# 1.0%\r## 2.0%\r');

  // Then
  assert.deepEqual(read, ['# 1.0%', '## 2.0%']);
});

test('the last line comes at the end, though nothing ended it', () => {
  // Given
  const lines = new TextLines();
  lines.read('First\nLast');

  // When
  const last = lines.end();

  // Then
  assert.deepEqual(last, ['Last']);
});
