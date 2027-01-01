// Tests for LineReader (lineReader.ts), with what eventLog.test.ts doesn't check through
// the event log, which finds where its lines end with one: that asking whether there's a
// line again finds the same, and that there's no line end past the last line.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { LineReader } from './lineReader.ts';
import { TempFolder } from '../../../test-helpers/tempFolder.ts';

// The lines of a new file that holds text. The file is closed when the test t ends.
function linesOf(t: TestContext, text: string) {
  const file = path.join(TempFolder.make(), 'lines.txt');
  fs.writeFileSync(file, text);
  const fd = fs.openSync(file, 'r');
  t.after(() => fs.closeSync(fd));
  return new LineReader(fd);
}

// Where each of lines ends, as the event log finds them.
function endsOf(lines: LineReader) {
  const ends: number[] = [];
  while (lines.hasNextLine()) ends.push(lines.nextLineEnd());
  return ends;
}

test('says where each line ends, in bytes, after its line break', (t) => {
  // Given
  const lines = linesOf(t, 'a\nbc\n\né\n');

  // When
  const ends = endsOf(lines);

  // Then
  assert.deepEqual(ends, [2, 5, 6, 9]);
});

test('takes no line from the end of a file that has no line break', (t) => {
  // Given
  const lines = linesOf(t, 'a\nbc');

  // When
  const ends = endsOf(lines);

  // Then
  assert.deepEqual(ends, [2]);
});

test('finds the same next line however often it’s asked whether there is one', (t) => {
  // Given
  const lines = linesOf(t, 'a\nbc\n');
  lines.hasNextLine();
  lines.hasNextLine();

  // When
  const end = lines.nextLineEnd();

  // Then
  assert.equal(end, 2);
});

test('throws when asked where a line ends after the last', (t) => {
  // Given
  const lines = linesOf(t, 'a\n');
  lines.nextLineEnd();

  // When
  const next = () => lines.nextLineEnd();

  // Then
  assert.throws(next, /no more lines/);
});
