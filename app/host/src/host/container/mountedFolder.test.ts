// Tests for the folder of a host's that the app's container has mounted (mountedFolder.ts): which
// paths it takes, and when two are the same folder's.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MountedFolder } from './mountedFolder.ts';

test('takes an absolute path of any system that Docker runs on', () => {
  // Given
  const texts = ['/srv/data', '/Users/me/My Code', 'C:\\Users\\me\\data', 'd:/data', '\\\\wsl.localhost\\Ubuntu\\home\\me'];

  // When
  const paths = texts.map(MountedFolder.pathOf);

  // Then
  assert.deepEqual(paths, texts);
});

test('takes no other path, as it couldn’t tell which folder it starts from', () => {
  // Given
  const texts = ['', '  ', 'data', './data', '~/data', '$HOME/data', 'C:data', '\\data', '\\\\'];

  // When
  const paths = texts.map(MountedFolder.pathOf);

  // Then
  assert.deepEqual(paths, texts.map(() => undefined));
});

test('leaves out the spaces around a path, and the separators at its end', () => {
  // Given
  const texts = [' /srv/data ', '/srv/data/', '/srv/data//', 'C:\\data\\'];

  // When
  const paths = texts.map(MountedFolder.pathOf);

  // Then
  assert.deepEqual(paths, ['/srv/data', '/srv/data', '/srv/data', 'C:\\data']);
});

test('ends the root of a disk in a slash, whichever system it’s on', () => {
  // Given
  const texts = ['/', 'C:\\', 'C:/'];

  // When
  const paths = texts.map(MountedFolder.pathOf);

  // Then
  assert.deepEqual(paths, ['/', 'C:/', 'C:/']);
});

test('takes two paths for the same folder’s when they differ only in what Windows passes over: a separator, or on a drive, a capital', () => {
  // Given
  const pairs = [
    ['C:\\data\\a', 'C:/data/a'],
    ['C:\\Data', 'c:\\data'],
    ['/srv/data', '/srv/data'],
    ['', ''],
    ['/srv/data', '/srv/Data'],
    ['/srv/data', '/srv/other'],
    ['/srv/data', ''],
  ];

  // When
  const same = pairs.map(([one, other]) => MountedFolder.isSame(one, other));

  // Then
  assert.deepEqual(same, [true, true, true, true, false, false, false]);
});
