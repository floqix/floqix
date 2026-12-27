// Tests for ComponentCrops (componentCrops.ts), whose crops the app's tests cut only on
// Windows, from reference screenshots that don't show where a crop's edges should be:
// what a crop takes in, with its margin, and where it stops at the image's edges.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ComponentCrops } from './componentCrops.ts';
import type { Image } from '../png/png.ts';

// An image as wide and as high as size, each of whose pixels has its row in red and its
// column in green, so a crop's pixels say where they were.
function placed(size: number): Image {
  const pixels = Buffer.alloc(size * size * 4);
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) pixels.set([row, column, 0, 255], (row * size + column) * 4);
  }
  return { width: size, height: size, pixels };
}

// Where image's pixels were, as placed numbered them: the row and column of its first
// pixel and of its last.
function corners(image: Image) {
  const last = image.pixels.length - 4;
  return { width: image.width, height: image.height, first: [image.pixels[0], image.pixels[1]], last: [image.pixels[last], image.pixels[last + 1]] };
}

test('takes in the box, with MARGIN around it on each side', () => {
  // Given
  const image = placed(40);
  const box = { left: 10, top: 12, width: 5, height: 3 };

  // When
  const crop = ComponentCrops.cut(image, box);

  // Then
  const margin = ComponentCrops.MARGIN;
  const expected = { width: 5 + 2 * margin, height: 3 + 2 * margin, first: [12 - margin, 10 - margin], last: [14 + margin, 14 + margin] };
  assert.deepEqual(corners(crop), expected);
});

test('stops at the edges of the image, and takes in a box that ends part way through a pixel', () => {
  // Given
  const image = placed(4);

  // When
  const crop = ComponentCrops.cut(image, { left: 0.5, top: 2.5, width: 1, height: 1 });

  // Then
  assert.deepEqual(corners(crop), { width: 4, height: 4, first: [0, 0], last: [3, 3] });
});
