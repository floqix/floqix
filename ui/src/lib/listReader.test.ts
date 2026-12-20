// Tests for reading a list or a text in order (listReader.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ListReader } from './listReader.ts';

// What's left for reader to read, which it reads.
function rest<T>(reader: ListReader<T>) {
  const left: T[] = [];
  while (reader.hasNext()) left.push(reader.next());
  return left;
}

test("reads a list's items, or a text's characters, in order, from the start or a place", () => {
  // Given
  const readers = [new ListReader(['a', 'b', 'c']), new ListReader('"hi"', 1)];

  // When
  const read = readers.map((reader) => rest(reader));

  // Then
  assert.deepEqual(read, [
    ['a', 'b', 'c'],
    ['h', 'i', '"'],
  ]);
});

test('looks at the next item without reading past it', () => {
  // Given
  const reader = new ListReader(['a', 'b']);
  reader.peek();

  // When
  const next = reader.next();

  // Then
  assert.equal(next, 'a');
});

test('finds no next item to look at once it has read them all', () => {
  // Given
  const reader = new ListReader(['a']);
  reader.next();

  // When
  const next = reader.peek();

  // Then
  assert.equal(next, undefined);
});

test("reads the items that pass a test, up to the first that doesn't or the end", () => {
  // Given
  const lists = [
    [1, 2, 3, 1],
    [1, 2],
    [5, 1],
  ];

  // When
  const passed = lists.map((list) => new ListReader(list).nextWhile((item) => item < 3));

  // Then
  assert.deepEqual(passed, [[1, 2], [1, 2], []]);
});

test('goes on from the first item that failed the test', () => {
  // Given
  const reader = new ListReader(['  a', '  b', 'c', '  d']);
  reader.nextWhile((line) => line.startsWith(' '));

  // When
  const next = reader.next();

  // Then
  assert.equal(next, 'c');
});

test('skips the items before a point in a list kept in order', () => {
  // Given
  const sorted = [1, 3, 3, 5, 8];
  const points = [0, 3, 4, 9];

  // When
  const after = points.map((point) => {
    const reader = new ListReader(sorted);
    reader.skipSortedWhile((item) => item < point);
    return rest(reader);
  });

  // Then
  assert.deepEqual(after, [[1, 3, 3, 5, 8], [3, 3, 5, 8], [5, 8], []]);
});

test('skips from where it has got to, never back', () => {
  // Given
  const reader = new ListReader([1, 2, 3, 4, 5], 2);

  // When
  reader.skipSortedWhile((item) => item < 2);

  // Then
  assert.deepEqual(rest(reader), [3, 4, 5]);
});
