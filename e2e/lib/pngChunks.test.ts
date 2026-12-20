// Tests for PngChunks (pngChunks.ts), with what the screenshot's test doesn't check through
// Png.decode, which stops reading a screenshot's chunks at its last, IEND: a file whose
// chunks run to its end.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PngChunks } from './pngChunks.ts';

// A chunk of a PNG file of type, with body, and a checksum that's left as 0, as nothing
// here checks it.
function chunk(type: string, body: string) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(body.length);
  return Buffer.concat([length, Buffer.from(type, 'latin1'), Buffer.from(body, 'latin1'), Buffer.alloc(4)]);
}

// Each of chunks, in turn, with its body as text.
function each(chunks: PngChunks) {
  const read: { type: string; body: string }[] = [];
  while (chunks.hasNextChunk()) {
    const { type, body } = chunks.nextChunk();
    read.push({ type, body: body.toString('latin1') });
  }
  return read;
}

test('reads each chunk’s type and body, from after the first 8 bytes to the file’s end', () => {
  // Given
  const chunks = new PngChunks(Buffer.concat([Buffer.alloc(8), chunk('IHDR', 'header'), chunk('tEXt', 'note')]));

  // When
  const read = each(chunks);

  // Then
  assert.deepEqual(read, [
    { type: 'IHDR', body: 'header' },
    { type: 'tEXt', body: 'note' },
  ]);
});
