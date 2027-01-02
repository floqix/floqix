// Tests for the fault that changes a byte of each download (corruptedDownload.ts). They change
// nothing, so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CorruptedDownload } from './corruptedDownload.ts';
import { TestDownload } from './testDownload.ts';

// Where what came differs from the file.
function changedAt(body: Buffer) {
  return [...body.keys()].filter((i) => body[i] !== TestDownload.FILE[i]);
}

test('given how many bytes come first, the one after them is changed', async () => {
  // Given
  const fault = new CorruptedDownload(5);

  // When
  const body = await new TestDownload(fault).file();

  // Then
  assert.deepEqual({ length: body.length, changed: changedAt(body) }, { length: 10, changed: [5] });
});

test('given none, the last is, which a download that goes on from where another stopped takes in too', async () => {
  // Given
  const fault = new CorruptedDownload();

  // When
  const body = await new TestDownload(fault).file();

  // Then
  assert.deepEqual({ length: body.length, changed: changedAt(body) }, { length: 10, changed: [9] });
});
