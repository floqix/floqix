// Tests for reading and comparing the app's versions by their three numbers
// (versionNumbers.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { VersionNumbers } from './versionNumbers.ts';

test('the same three numbers are the same version, compared as numbers', () => {
  // Given
  const pairs: [string, string][] = [
    ['v1.1.0', '1.1.0'],
    ['1.1.0', 'v1.1.0'],
    ['v1.01.0', '1.1.0'],
  ];

  // When
  const same = pairs.map(([version, other]) => VersionNumbers.isSame(version, other));

  // Then
  assert.deepEqual(same, [true, true, true]);
});

test('a higher or a lower number in any place is another version', () => {
  // Given
  const pairs: [string, string][] = [
    ['v1.2.0', '1.1.0'],
    ['v2.0.0', '1.9.9'],
    ['v1.1.1', '1.1.0'],
    ['v1.10.0', '1.1.0'],
    ['v1.0.9', '1.1.0'],
    ['v0.9.0', '1.0.0'],
  ];

  // When
  const same = pairs.map(([version, other]) => VersionNumbers.isSame(version, other));

  // Then
  assert.deepEqual(same, [false, false, false, false, false, false]);
});

test('a version without three numbers is never the same as another', () => {
  // Given
  const pairs: [string, string][] = [
    ['nightly', 'nightly'],
    ['v1.1', '1.1.0'],
    ['v1.1.0', 'dev'],
  ];

  // When
  const same = pairs.map(([version, other]) => VersionNumbers.isSame(version, other));

  // Then
  assert.deepEqual(same, [false, false, false]);
});

test('a higher number at the first place they differ is newer, compared as numbers', () => {
  // Given
  const pairs: [string, string][] = [
    ['1.2.0', '1.1.9'],
    ['v2.0.0', '1.9.9'],
    ['1.1.1', 'v1.1.0'],
    ['1.10.0', '1.9.0'],
  ];

  // When
  const newer = pairs.map(([version, other]) => VersionNumbers.isNewer(version, other));

  // Then
  assert.deepEqual(newer, [true, true, true, true]);
});

test('the same version, an older one, or one without three numbers is not newer', () => {
  // Given
  const pairs: [string, string][] = [
    ['1.2.0', 'v1.2.0'],
    ['1.1.9', '1.2.0'],
    ['1.9.0', '1.10.0'],
    ['nightly', '1.2.0'],
    ['1.2.0', 'dev'],
  ];

  // When
  const newer = pairs.map(([version, other]) => VersionNumbers.isNewer(version, other));

  // Then
  assert.deepEqual(newer, [false, false, false, false, false]);
});

test('versions sort newest first, compared as numbers', () => {
  // Given
  const versions = ['1.9.0', '1.10.0', 'v1.2.0', '2.0.0', '1.2.1'];

  // When
  const sorted = versions.toSorted(VersionNumbers.newestFirst);

  // Then
  assert.deepEqual(sorted, ['2.0.0', '1.10.0', '1.9.0', '1.2.1', 'v1.2.0']);
});

test("a tag reads as its three numbers, without its v or what follows them, and one without three as none", () => {
  // Given
  const tags = ['v1.2.0', '1.10.3', 'v2.0.0-beta.1', 'v1.2', 'nightly'];

  // When
  const plain = tags.map(VersionNumbers.plain);

  // Then
  assert.deepEqual(plain, ['1.2.0', '1.10.3', '2.0.0', undefined, undefined]);
});
