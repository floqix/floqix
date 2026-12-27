// Tests for how much of a change the app shows (truncatedPatch.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TruncatedPatch } from './truncatedPatch.main.ts';

test("a change that fits is whole, and its lines are counted without headers and notes", () => {
  // Given
  const lines = ['@@ -1,2 +1,2 @@', ' one', '-two', '+2', '\\ No newline at end of file'];

  // When
  const truncated = TruncatedPatch.of(lines);

  // Then
  assert.deepEqual(truncated, { patch: lines.join('\n'), truncated: false, lineCount: 3 });
});

test('a change of more lines than the app shows has its first 5,000', () => {
  // Given
  const lines = Array.from({ length: 6000 }, (_, index) => `+line ${index + 1}`);

  // When
  const truncated = TruncatedPatch.of(lines);

  // Then
  assert.deepEqual(truncated, { patch: lines.slice(0, 5000).join('\n'), truncated: true, lineCount: 6000 });
});

test('a change of very long lines has the first whole ones that fit', () => {
  // Given
  const lines = ['@@ -1,3 +1,3 @@', ...['-', '+', ' '].map((indicator) => indicator + 'x'.repeat(200_000))];

  // When
  const truncated = TruncatedPatch.of(lines);

  // Then
  // Compared here, as a failure would otherwise print the lines.
  assert.deepEqual({ ...truncated, patch: truncated.patch === lines.slice(0, 3).join('\n') }, { patch: true, truncated: true, lineCount: 3 });
});

test('a first line too long to fit has its start', () => {
  // Given
  const lines = ['@@ -1,1 +1,1 @@', `-${'x'.repeat(600_000)}`, `+${'y'.repeat(600_000)}`];

  // When
  const truncated = TruncatedPatch.of(lines);

  // Then
  assert.deepEqual({ ...truncated, patch: truncated.patch === lines.join('\n').slice(0, 500_000) }, { patch: true, truncated: true, lineCount: 2 });
});
