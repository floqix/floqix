// Tests for which versions the update banner stays closed for once you've closed it
// (dismissedUpdate.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DismissedUpdate } from './dismissedUpdate.ts';

test('a banner never closed hides no version', () => {
  // Given
  const dismissed = undefined;

  // When
  const hidden = DismissedUpdate.hides('1.2.0', dismissed);

  // Then
  assert.equal(hidden, false);
});

test('the version you closed it on, or an older one, stays hidden', () => {
  // Given
  const pairs: [string, string][] = [
    ['1.2.0', '1.2.0'],
    ['1.1.9', '1.2.0'],
    ['1.1.0', '1.2.0'],
    ['0.9.0', '1.0.0'],
  ];

  // When
  const hidden = pairs.map(([version, dismissed]) => DismissedUpdate.hides(version, dismissed));

  // Then
  assert.deepEqual(hidden, [true, true, true, true]);
});

test('a newer version shows it again, compared as numbers', () => {
  // Given
  const pairs: [string, string][] = [
    ['1.2.1', '1.2.0'],
    ['1.3.0', '1.2.0'],
    ['2.0.0', '1.9.9'],
    ['1.10.0', '1.9.0'],
  ];

  // When
  const hidden = pairs.map(([version, dismissed]) => DismissedUpdate.hides(version, dismissed));

  // Then
  assert.deepEqual(hidden, [false, false, false, false]);
});

test('a version without three numbers keeps nothing hidden', () => {
  // Given
  const pairs: [string, string][] = [
    ['1.2.0', 'nightly'],
    ['1.2.0', ''],
    ['nightly', '1.2.0'],
  ];

  // When
  const hidden = pairs.map(([version, dismissed]) => DismissedUpdate.hides(version, dismissed));

  // Then
  assert.deepEqual(hidden, [false, false, false]);
});
