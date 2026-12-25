// Tests for how New project takes the folder of a project on a Linux host (hostFolder.ts):
// its absolute path there, typed in.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostFolder } from './hostFolder.ts';

test('an absolute path on the host is taken as typed, without the spaces around it', () => {
  // Given
  const typed = '  /home/me/code/site ';

  // When
  const found = HostFolder.check(typed, 'build-box');

  // Then
  assert.deepEqual(found, { path: '/home/me/code/site' });
});

test('an empty folder asks for its absolute path on the host', () => {
  // Given
  const typed = '   ';

  // When
  const found = HostFolder.check(typed, 'build-box');

  // Then
  assert.deepEqual(found, { error: "Give the folder's absolute path on build-box." });
});

test("a path that doesn't start from / asks for the absolute path", () => {
  // Given
  const typed = 'code/site';

  // When
  const found = HostFolder.check(typed, 'build-box');

  // Then
  assert.deepEqual(found, { error: 'Give the absolute path to the folder, starting with /.' });
});
