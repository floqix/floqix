// Tests for the lines of a change that Claude asks to make, as the chat draws them (changeLines.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ChangeLineKinds } from '../change-line-kind/changeLineKinds.ts';
import type { ChangeLine } from '../interfaces/ChangeLine.ts';
import { ChangeLines } from './changeLines.ts';

// The patch of a change, from its lines, which was compared with the file unless compared says not.
function change(lines: string[], compared = true) {
  return { patch: lines.join('\n'), compared };
}

// What's marked as changed in each line that has anything marked, by its text.
function marksOf(lines: ChangeLine[]) {
  const rewritten = lines.filter(({ parts }) => parts);
  return rewritten.map(({ text, parts = [] }) => [text, parts.filter(({ changed }) => changed).map((part) => part.text)]);
}

test("each line loses its sign, and a hunk's header and the note on a line break stay whole", () => {
  // Given
  const patch = change(['@@ -1,2 +1,2 @@', ' Beds', '-Leeks', '\\ No newline at end of file', '+Kale']);

  // When
  const lines = ChangeLines.of(patch);

  // Then
  assert.deepEqual(lines, [
    { kind: ChangeLineKinds.HUNK, text: '@@ -1,2 +1,2 @@' },
    { kind: ChangeLineKinds.CONTEXT, text: 'Beds' },
    { kind: ChangeLineKinds.REMOVED, text: 'Leeks' },
    { kind: ChangeLineKinds.NOTE, text: '\\ No newline at end of file' },
    { kind: ChangeLineKinds.ADDED, text: 'Kale' },
  ]);
});

test("a whole version that wasn't compared has plain lines, even those that start with a sign", () => {
  // Given
  const version = change([' - Leeks', ' ', ' + Kale'], false);

  // When
  const lines = ChangeLines.of(version);

  // Then
  assert.deepEqual(lines, [
    { kind: ChangeLineKinds.PLAIN, text: '- Leeks' },
    { kind: ChangeLineKinds.PLAIN, text: '' },
    { kind: ChangeLineKinds.PLAIN, text: '+ Kale' },
  ]);
});

test('a change to nothing has no lines', () => {
  // Given
  const nothing = change([]);

  // When
  const lines = ChangeLines.withChangedWords(nothing);

  // Then
  assert.deepEqual(lines, []);
});

test("the lines counted are the file's, without the headers and the notes", () => {
  // Given
  const lines = ChangeLines.of(change(['@@ -1,2 +1,2 @@', ' Beds', '-Leeks', '\\ No newline at end of file', '+Kale']));

  // When
  const count = ChangeLines.countOf(lines);

  // Then
  assert.equal(count, 3);
});

test('the words that changed are marked in a line that was rewritten, and in what it became', () => {
  // Given
  const patch = change([' # Beds', '-The north bed has two rows of leeks.', '+The north bed has three rows of kale.']);

  // When
  const lines = ChangeLines.withChangedWords(patch);

  // Then
  assert.deepEqual(marksOf(lines), [
    ['The north bed has two rows of leeks.', ['two', 'leeks']],
    ['The north bed has three rows of kale.', ['three', 'kale']],
  ]);
});

test('the pieces of a line that was rewritten make up the whole line', () => {
  // Given
  const patch = change(['-  const beds = open(gate, "north");', '+  const rows = open(gate, "south", true);']);

  // When
  const lines = ChangeLines.withChangedWords(patch);

  // Then
  const joined = lines.map(({ parts = [] }) => parts.map(({ text }) => text).join(''));
  assert.deepEqual(joined, ['  const beds = open(gate, "north");', '  const rows = open(gate, "south", true);']);
});

test('spaces between two words that changed are marked with them', () => {
  // Given
  const patch = change(['-Water the north bed at dawn.', '+Water the lower field at dawn.']);

  // When
  const lines = ChangeLines.withChangedWords(patch);

  // Then
  assert.deepEqual(marksOf(lines), [
    ['Water the north bed at dawn.', ['north bed']],
    ['Water the lower field at dawn.', ['lower field']],
  ]);
});

test('a line goes with the added line most like it, past one that is new', () => {
  // Given
  const patch = change(['-Leeks go in the north bed.', '+Everything else waits for spring.', '+Leeks go in the south bed.']);

  // When
  const lines = ChangeLines.withChangedWords(patch);

  // Then
  assert.deepEqual(marksOf(lines), [
    ['Leeks go in the north bed.', ['north']],
    ['Leeks go in the south bed.', ['south']],
  ]);
});

test('nothing is marked in lines that have too little in common', () => {
  // Given
  const patch = change(['-Leeks go in the north bed.', '+Nobody has watered since June, so start there.']);

  // When
  const lines = ChangeLines.withChangedWords(patch);

  // Then
  assert.deepEqual(marksOf(lines), []);
});

test("a missing line break's note doesn't keep the lines on its two sides apart", () => {
  // Given
  const patch = change(['-Two rows of leeks', '\\ No newline at end of file', '+Two rows of kale']);

  // When
  const lines = ChangeLines.withChangedWords(patch);

  // Then
  assert.deepEqual(marksOf(lines), [
    ['Two rows of leeks', ['leeks']],
    ['Two rows of kale', ['kale']],
  ]);
});

test('each place of a change is compared by itself, in the order its lines are in', () => {
  // Given
  const edits = change(['-Two rows of leeks', '+Two rows of kale', '-One row of beans', '+One row of peas'], false);

  // When
  const lines = ChangeLines.withChangedWords(edits);

  // Then
  assert.deepEqual(marksOf(lines), [
    ['Two rows of leeks', ['leeks']],
    ['Two rows of kale', ['kale']],
    ['One row of beans', ['beans']],
    ['One row of peas', ['peas']],
  ]);
});

test('a place with too many lines to compare has nothing marked', () => {
  // Given
  const rows = Array.from({ length: 21 }, (_, index) => index);
  const patch = change([...rows.map((row) => `-Row ${row} has leeks`), ...rows.map((row) => `+Row ${row} has kale`)]);

  // When
  const lines = ChangeLines.withChangedWords(patch);

  // Then
  assert.deepEqual(marksOf(lines), []);
});

test('a word keeps the marks on its letters, so none is drawn apart from its letter', () => {
  // Given
  const patch = change(['-The cafe\u0301 opens at nine every day', '+The cafe\u0300 opens at nine every day']);

  // When
  const lines = ChangeLines.withChangedWords(patch);

  // Then
  assert.deepEqual(marksOf(lines), [
    ['The cafe\u0301 opens at nine every day', ['cafe\u0301']],
    ['The cafe\u0300 opens at nine every day', ['cafe\u0300']],
  ]);
});
