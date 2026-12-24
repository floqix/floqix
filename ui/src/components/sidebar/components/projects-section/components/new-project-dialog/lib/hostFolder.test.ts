// Tests for how New project takes the folder of a project on a Linux host (hostFolder.ts):
// its full path there, typed in.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostFolder } from './hostFolder.ts';

test('a full path on the host is taken as typed, without the spaces around it', () => {
  // Given
  const typed = '  /home/me/code/site ';

  // When
  const found = HostFolder.check(typed, 'build-box');

  // Then
  assert.deepEqual(found, { path: '/home/me/code/site' });
});

test('an empty folder asks for its full path on the host', () => {
  // Given
  const typed = '   ';

  // When
  const found = HostFolder.check(typed, 'build-box');

  // Then
  assert.deepEqual(found, { error: "Give the folder's full path on build-box." });
});

test("a path that doesn't start from / asks for the full path", () => {
  // Given
  const typed = 'code/site';

  // When
  const found = HostFolder.check(typed, 'build-box');

  // Then
  assert.deepEqual(found, { error: 'Give the full path to the folder, starting with /.' });
});
