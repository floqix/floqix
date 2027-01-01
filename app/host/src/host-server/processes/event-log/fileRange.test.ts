// Tests for FileRange (fileRange.ts), with what eventLog.test.ts doesn't check through the
// event log, which reads its events with one: a range that runs past the end of the file.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { FileRange } from './fileRange.ts';
import { TempFolder } from '../../../test-helpers/tempFolder.ts';

// A new file that holds text, open to read. It's closed when the test t ends.
function opened(t: TestContext, text: string) {
  const file = path.join(TempFolder.make(), 'range.txt');
  fs.writeFileSync(file, text);
  const fd = fs.openSync(file, 'r');
  t.after(() => fs.closeSync(fd));
  return fd;
}

test('reads the bytes from one place in a file to another, as text', (t) => {
  // Given
  const fd = opened(t, 'a é b');

  // When
  const text = new FileRange(fd, 2, 6).text();

  // Then
  assert.equal(text, 'é b');
});

test('reads what the file has of a range that runs past its end', (t) => {
  // Given
  const fd = opened(t, 'abc');

  // When
  const text = new FileRange(fd, 1, 10).text();

  // Then
  assert.equal(text, 'bc');
});
