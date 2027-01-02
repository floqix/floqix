// Tests for DownloadOffset (downloadOffset.ts), which finds a byte of a download in its
// chunks. They change nothing, so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DownloadOffset } from './downloadOffset.ts';

// Where the byte after so many others is in each chunk of a download, whose chunks are as long
// as lengths says.
function indexes(after: number, lengths: number[]) {
  const offset = new DownloadOffset(after);
  return lengths.map((length) => offset.nextIndex(Buffer.alloc(length)));
}

test('is in the chunk that it comes in, and in none before or after', () => {
  // Given
  const lengths = [4, 4, 4];

  // When
  const found = indexes(5, lengths);

  // Then
  assert.deepEqual(found, [undefined, 1, undefined]);
});

test('is at the start of the next chunk when the one before ends right before it', () => {
  // Given
  const lengths = [4, 0, 4];

  // When
  const found = indexes(4, lengths);

  // Then
  assert.deepEqual(found, [undefined, undefined, 0]);
});

test('is in no chunk of a download that ends before it', () => {
  // Given
  const lengths = [4, 4];

  // When
  const found = indexes(8, lengths);

  // Then
  assert.deepEqual(found, [undefined, undefined]);
});
