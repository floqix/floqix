// Tests for DiffPicture (diffPicture.ts), which the screenshot's test makes only from a
// screenshot that looks as the kept one does, so with no pixel that differs: how it draws
// each kind of pixel, and how it counts those that differ.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DiffPicture } from './diffPicture.ts';

// A black pixel, as the kept screenshot has it.
const BLACK = Buffer.from([0, 0, 0, 255]);

test('draws a pixel that differs in red, and one that’s the same faded, in the order they come', () => {
  // Given
  const diff = new DiffPicture(2, 1);
  diff.addDiffering();
  diff.addSame(BLACK);

  // When
  const image = diff.image();

  // Then
  const expected = { width: 2, height: 1, pixels: Buffer.from([255, 0, 0, 255, 204, 204, 204, 255]) };
  assert.deepEqual(image, expected);
});

test('counts the pixels that differ', () => {
  // Given
  const diff = new DiffPicture(3, 1);
  diff.addDiffering();
  diff.addSame(BLACK);
  diff.addDiffering();

  // When
  const differing = diff.differingPixels();

  // Then
  assert.equal(differing, 2);
});
