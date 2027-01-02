// Tests for what changes from one version of a text to another (textComparison.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TextComparison } from './textComparison.main.ts';

// A text of twenty lines, 'line 1' to 'line 20', with each line that changes names in its place.
function lines(changes = new Map<number, string>()) {
  return Array.from({ length: 20 }, (_, index) => `${changes.get(index + 1) ?? `line ${index + 1}`}\n`).join('');
}

test('a change has a header that says where it is, and three unchanged lines on each side', () => {
  // Given
  const versions = { before: lines(), after: lines(new Map([[10, 'line ten']])) };

  // When
  const patch = new TextComparison(versions).patchLines();

  // Then
  assert.deepEqual(patch, ['@@ -7,7 +7,7 @@', ' line 7', ' line 8', ' line 9', '-line 10', '+line ten', ' line 11', ' line 12', ' line 13']);
});

test('changes up to six lines apart share a hunk, and those further apart have one each', () => {
  // Given
  const versions = { before: lines(), after: lines(new Map([[1, 'first'], [8, 'eighth'], [16, 'sixteenth']])) };

  // When
  const patch = new TextComparison(versions).patchLines();

  // Then
  assert.deepEqual(
    patch.filter((line) => /^[-+@]/.test(line)),
    ['@@ -1,11 +1,11 @@', '-line 1', '+first', '-line 8', '+eighth', '@@ -13,7 +13,7 @@', '-line 16', '+sixteenth'],
  );
});

test('it counts the lines added and deleted', () => {
  // Given
  const versions = { before: lines(), after: lines(new Map([[4, 'one\ntwo\nthree'], [18, 'line 17\nline 18']])) };

  // When
  const comparison = new TextComparison(versions);

  // Then
  assert.deepEqual([comparison.additions(), comparison.deletions()], [4, 1]);
});

test('a text that was empty has every line added, without a header', () => {
  // Given
  const versions = { before: '', after: 'one\n\ntwo' };

  // When
  const patch = new TextComparison(versions).patchLines();

  // Then
  assert.deepEqual(patch, ['+one', '+', '+two']);
});

test('a text that ends up empty has every line deleted', () => {
  // Given
  const versions = { before: 'one\ntwo\n', after: '' };

  // When
  const patch = new TextComparison(versions).patchLines();

  // Then
  assert.deepEqual(patch, ['@@ -1,2 +0,0 @@', '-one', '-two']);
});

test('a line break gone from the end is a change, which says so', () => {
  // Given
  const versions = { before: 'one\ntwo\n', after: 'one\ntwo' };

  // When
  const patch = new TextComparison(versions).patchLines();

  // Then
  assert.deepEqual(patch, ['@@ -1,2 +1,2 @@', ' one', '-two', '+two', '\\ No newline at end of file']);
});

test('nothing is said of a last line without a line break when neither version has one', () => {
  // Given
  const versions = { before: 'one\ntwo', after: 'one\n2' };

  // When
  const patch = new TextComparison(versions).patchLines();

  // Then
  assert.deepEqual(patch, ['@@ -1,2 +1,2 @@', ' one', '-two', '+2']);
});

test('two versions that are the same have no hunks', () => {
  // Given
  const versions = { before: lines(), after: lines() };

  // When
  const patch = new TextComparison(versions).patchLines();

  // Then
  assert.deepEqual(patch, []);
});
