import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WebpFile } from './webpFile.ts';

// The first 30 bytes of a WebP file whose first chunk has this type, with the chunk's own bytes, which
// start at 20.
function webpFile(type: string, chunk: number[]) {
  return Buffer.concat([Buffer.from(`RIFF\0\0\0\0WEBP${type}\0\0\0\0`, 'latin1'), Buffer.from(chunk)], 30);
}

function sizeOf(file: Buffer) {
  const { width, height } = new WebpFile(file);
  return [width, height];
}

test('reads the size of a lossless image', () => {
  // Given
  const sizes = (1408 - 1) | ((836 - 1) << 14);
  const file = webpFile('VP8L', [0x2f, sizes & 0xff, (sizes >> 8) & 0xff, (sizes >> 16) & 0xff, (sizes >> 24) & 0xff]);

  // When
  const size = sizeOf(file);

  // Then
  assert.deepEqual(size, [1408, 836]);
});

test('reads the size of a lossy image', () => {
  // Given
  const file = webpFile('VP8 ', [0, 0, 0, 0x9d, 0x01, 0x2a, 1408 & 0xff, 1408 >> 8, 836 & 0xff, 836 >> 8]);

  // When
  const size = sizeOf(file);

  // Then
  assert.deepEqual(size, [1408, 836]);
});

test('reads the size of an image with transparency', () => {
  // Given
  const file = webpFile('VP8X', [0x10, 0, 0, 0, 1407 & 0xff, 1407 >> 8, 0, 835 & 0xff, 835 >> 8, 0]);

  // When
  const size = sizeOf(file);

  // Then
  assert.deepEqual(size, [1408, 836]);
});

test('fails on a file of another format', () => {
  // Given
  const png = Buffer.from('\x89PNG\r\n\x1a\n\0\0\0\rIHDR\0\0\0\0\0\0\0\0\0\0\0\0', 'latin1');

  // When
  const read = () => new WebpFile(png);

  // Then
  assert.throws(read, /Not a WebP file/);
});
