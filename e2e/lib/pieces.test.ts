// Tests for Pieces (pieces.ts), with what the screenshot's test doesn't check through
// Png and Screenshots, which walk whole rows and pixels with it: a last piece that's
// short, what's past the end, and writing to a piece.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Pieces } from './pieces.ts';

// Each of pieces, in turn, as a list of its bytes.
function each(pieces: Pieces) {
  const read: number[][] = [];
  while (pieces.hasNext()) read.push([...pieces.next()]);
  return read;
}

test('gives a buffer’s pieces of one size, one after another, the last with what’s left', () => {
  // Given
  const pieces = new Pieces(Buffer.from([1, 2, 3, 4, 5, 6, 7]), 3);

  // When
  const read = each(pieces);

  // Then
  assert.deepEqual(read, [
    [1, 2, 3],
    [4, 5, 6],
    [7],
  ]);
});

test('gives an empty piece past the buffer’s end', () => {
  // Given
  const pieces = new Pieces(Buffer.from([1, 2]), 2);
  pieces.next();

  // When
  const piece = pieces.next();

  // Then
  assert.equal(piece.length, 0);
});

test('writes what’s written to a piece in the buffer', () => {
  // Given
  const buffer = Buffer.alloc(4);
  const pieces = new Pieces(buffer, 2);
  pieces.next();

  // When
  pieces.next().set([8, 9]);

  // Then
  assert.deepEqual([...buffer], [0, 0, 8, 9]);
});
