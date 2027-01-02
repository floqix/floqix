// Tests for the fault that cuts each download off (cutOffDownload.ts). They change nothing,
// so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CutOffDownload } from './cutOffDownload.ts';
import { TestDownload } from './testDownload.ts';

test('a download longer than what comes before it fails', async () => {
  // Given
  const fault = new CutOffDownload(9);

  // When
  const file = new TestDownload(fault).file();

  // Then
  await assert.rejects(file, /The connection drops here/);
});

test('only what comes before it has come by then', async () => {
  // Given
  const fault = new CutOffDownload(5);
  const download = new TestDownload(fault);

  // When
  await download.file().catch(() => {});

  // Then
  assert.equal(download.received().toString(), '01234');
});

test('a download that ends right there comes whole', async () => {
  // Given
  const fault = new CutOffDownload(10);

  // When
  const file = await new TestDownload(fault).file();

  // Then
  assert.deepEqual(file, TestDownload.FILE);
});
