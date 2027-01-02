// Tests for the fault that stops each download partway (stalledDownload.ts). They change
// nothing, so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { StalledDownload } from './stalledDownload.ts';
import { TestDownload } from './testDownload.ts';

test('a download longer than what comes before it stops before it has ended', async () => {
  // Given
  const fault = new StalledDownload(9);
  const download = new TestDownload(fault);

  // When
  const first = await Promise.race([download.file().then(() => 'ended'), fault.untilStalled().then(() => 'stalled')]);

  // Then
  assert.equal(first, 'stalled');
});

test('the rest comes once it goes on', async () => {
  // Given
  const fault = new StalledDownload(5);
  const download = new TestDownload(fault);
  await fault.untilStalled();

  // When
  fault.goOn();
  const file = await download.file();

  // Then
  assert.deepEqual(file, TestDownload.FILE);
});

test('a download that ends right there comes at once', async () => {
  // Given
  const fault = new StalledDownload(10);

  // When
  const file = await new TestDownload(fault).file();

  // Then
  assert.deepEqual(file, TestDownload.FILE);
});
