import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AddedFolders } from './addedFolders.main.ts';

test('the folders of the projects that the app starts with are not added ones', () => {
  // Given
  const added = new AddedFolders();

  // When
  const among = added.among(['/work/site', '/work/garden']);

  // Then
  assert.deepEqual(among, new Set());
});

test('the folder of a project that you add is one, once', () => {
  // Given
  const added = new AddedFolders();
  added.among(['/work/site']);

  // When
  const among = [added.among(['/work/site', '/work/garden']), added.among(['/work/site', '/work/garden'])];

  // Then
  assert.deepEqual(among, [new Set(['/work/garden']), new Set()]);
});

test('the first project that you add is in one', () => {
  // Given
  const added = new AddedFolders();
  added.among([]);

  // When
  const among = added.among(['/work/garden']);

  // Then
  assert.deepEqual(among, new Set(['/work/garden']));
});

test('the folder of a project that you deleted is one again as you add it again', () => {
  // Given
  const added = new AddedFolders();
  added.among(['/work/garden']);
  added.among([]);

  // When
  const among = added.among(['/work/garden']);

  // Then
  assert.deepEqual(among, new Set(['/work/garden']));
});

test('a second project in a folder does not make it one', () => {
  // Given
  const added = new AddedFolders();
  added.among(['/work/garden']);

  // When
  const among = added.among(['/work/garden', '/work/garden']);

  // Then
  assert.deepEqual(among, new Set());
});
