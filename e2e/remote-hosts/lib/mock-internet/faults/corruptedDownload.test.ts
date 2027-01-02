// Tests for the fault that changes a byte of each download (corruptedDownload.ts). They change
// nothing, so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { test } from 'node:test';
import { SiteAnswer } from '../siteAnswer.ts';
import { CorruptedDownload } from './corruptedDownload.ts';

const FILE = Buffer.from('0123456789');

// What the site's answer comes as, through fault, when the file comes in chunks of 4 bytes.
async function through(fault: CorruptedDownload) {
  const chunks = [FILE.subarray(0, 4), FILE.subarray(4, 8), FILE.subarray(8)];
  const answer = await fault.answer(async () => SiteAnswer.streaming(200, {}, Readable.from(chunks)));
  const read = [];
  for await (const chunk of answer.stream()) read.push(chunk as Buffer);
  return Buffer.concat(read);
}

// Where what came differs from the file.
function changedAt(body: Buffer) {
  return [...body.keys()].filter((i) => body[i] !== FILE[i]);
}

test('given how many bytes come first, the one after them is changed', async () => {
  // Given
  const fault = new CorruptedDownload(5);

  // When
  const body = await through(fault);

  // Then
  assert.deepEqual({ length: body.length, changed: changedAt(body) }, { length: 10, changed: [5] });
});

test('given none, the last is, which a download that goes on from where another stopped takes in too', async () => {
  // Given
  const fault = new CorruptedDownload();

  // When
  const body = await through(fault);

  // Then
  assert.deepEqual({ length: body.length, changed: changedAt(body) }, { length: 10, changed: [9] });
});
