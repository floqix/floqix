// Tests for reading text of one JSON value to a line as it comes (jsonLines.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JsonLines } from './jsonLines.main.ts';

test('a line that comes in two pieces is read once it has ended', () => {
  // Given
  const lines = new JsonLines<{ n: number }>();
  lines.read('{"n":1}\n{"n"');

  // When
  const read = lines.read(':2}\n');

  // Then
  assert.deepEqual(read, [{ n: 2 }]);
});

test('a line that is not JSON is left out', () => {
  // Given
  const lines = new JsonLines<{ n: number }>();

  // When
  const read = lines.read('{"n":1}\nnot json\n{"n":3}\n');

  // Then
  assert.deepEqual(read, [{ n: 1 }, { n: 3 }]);
});

test('the last line, which ended without a line break, comes at the end', () => {
  // Given
  const lines = new JsonLines<{ n: number }>();
  lines.read('{"n":1}\n{"n":2}');

  // When
  const last = lines.end();

  // Then
  assert.deepEqual(last, [{ n: 2 }]);
});

test('a line that comes in many pieces is read whole, and the line after it too', () => {
  // Given
  const lines = new JsonLines<{ n: number }>();
  for (const piece of ['{"n"', ':', '1']) lines.read(piece);

  // When
  const read = [...lines.read('2}\n{"n":'), ...lines.read('3}\n')];

  // Then
  assert.deepEqual(read, [{ n: 12 }, { n: 3 }]);
});
