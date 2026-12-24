// Tests for PngRows (pngRows.ts). The screenshot's test decodes the reference screenshot
// and the new one alike, so it can't tell rows undone wrongly in both, and Chromium's
// screenshots have no alpha and no row without a filter: these check each filter, and
// each kind of pixel, against rows worked out by hand.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PngRows } from './pngRows.ts';

// Each row of rows, copied into a row of an image with 4 bytes to a pixel, its alpha 255
// until a row with alpha sets it, as Png.decode copies them.
function copied(rows: PngRows, width: number, height: number) {
  return Array.from({ length: height }, () => {
    const row = Buffer.alloc(width * 4, 255);
    rows.copyNextRow(row);
    return [...row];
  });
}

test('spreads each pixel of a row without alpha over 4 bytes, leaving alpha as it was', () => {
  // Given
  // A row with no filter (0), of two pixels of red, green and blue.
  const rows = new PngRows(Buffer.from([0, 10, 20, 30, 40, 50, 60]), 2, 3);

  // When
  const image = copied(rows, 2, 1);

  // Then
  assert.deepEqual(image, [[10, 20, 30, 255, 40, 50, 60, 255]]);
});

test('copies a pixel with alpha whole', () => {
  // Given
  // A row with no filter (0), of a pixel of red, green, blue and alpha.
  const rows = new PngRows(Buffer.from([0, 10, 20, 30, 40]), 1, 4);

  // When
  const image = copied(rows, 1, 1);

  // Then
  assert.deepEqual(image, [[10, 20, 30, 40]]);
});

test('undoes Sub, Up and Average, from the bytes undone to the left and above', () => {
  // Given
  // Each row two pixels of red, green and blue, after its filter's byte: none (0), then
  // Sub (1), Up (2) and Average (3).
  const data = [
    [0, 10, 20, 30, 40, 50, 60],
    [1, 1, 2, 3, 4, 5, 6],
    [2, 1, 1, 1, 1, 1, 1],
    [3, 0, 0, 0, 0, 0, 0],
  ];
  const rows = new PngRows(Buffer.from(data.flat()), 2, 3);

  // When
  const image = copied(rows, 2, 4);

  // Then
  const expected = [
    [10, 20, 30, 255, 40, 50, 60, 255],
    // Each byte with the one to its left added.
    [1, 2, 3, 255, 5, 7, 9, 255],
    // Each byte with the one above added.
    [2, 3, 4, 255, 6, 8, 10, 255],
    // Each byte with half of the one to its left and the one above added.
    [1, 1, 2, 255, 3, 4, 6, 255],
  ];
  assert.deepEqual(image, expected);
});

test('undoes Paeth, from whichever of left, above and above left is closest to left + above − above left', () => {
  // Given
  // Two pixels of red, green and blue, with no filter (0), and then the row below, with
  // Paeth (4). In its second pixel, red takes the byte to its left, green the one above,
  // and blue the one above and to the left.
  const data = [
    [0, 0, 0, 15, 0, 10, 20],
    [4, 10, 0, 251, 0, 0, 0],
  ];
  const rows = new PngRows(Buffer.from(data.flat()), 2, 3);

  // When
  const image = copied(rows, 2, 2);

  // Then
  const expected = [
    [0, 0, 15, 255, 0, 10, 20, 255],
    [10, 0, 10, 255, 10, 10, 15, 255],
  ];
  assert.deepEqual(image, expected);
});

test('rejects a row with a filter it doesn’t know', () => {
  // Given
  const rows = new PngRows(Buffer.from([5, 10, 20, 30]), 1, 3);

  // When
  const copy = () => rows.copyNextRow(Buffer.alloc(4));

  // Then
  assert.throws(copy, /a filter this doesn't know: 5/);
});
