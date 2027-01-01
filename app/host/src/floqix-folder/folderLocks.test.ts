// Tests for doing one thing at a time in a folder (folderLocks.ts).
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { FolderLocks } from './folderLocks.ts';

// Something to do in a folder that takes a moment, and says in log when it starts and ends.
function slowly(name: string, log: string[]) {
  return async () => {
    log.push(`${name} starts`);
    await sleep(20);
    log.push(`${name} ends`);
  };
}

test('what is asked for in a folder waits for what was asked for there before it', async () => {
  // Given
  const folder = TempFolder.make();
  const log: string[] = [];

  // When
  await Promise.all([FolderLocks.withLock(folder, slowly('a copy', log)), FolderLocks.withLock(path.join(folder, 'skills', '..'), slowly('another', log))]);

  // Then
  const [first] = log[0].split(' starts');
  const second = first === 'another' ? 'a copy' : 'another';
  assert.deepEqual(log, [`${first} starts`, `${first} ends`, `${second} starts`, `${second} ends`]);
});

test('something that fails in a folder does not keep the next from being done', async () => {
  // Given
  const folder = TempFolder.make();
  const failing = FolderLocks.withLock(folder, () => Promise.reject(new Error('The disk is full.'))).catch(String);

  // When
  const next = await FolderLocks.withLock(folder, async () => 'done');

  // Then
  assert.deepEqual([await failing, next], ['Error: The disk is full.', 'done']);
});

test('what is asked for in another folder does not wait', async () => {
  // Given
  const log: string[] = [];

  // When
  await Promise.all([FolderLocks.withLock(TempFolder.make(), slowly('here', log)), FolderLocks.withLock(TempFolder.make(), slowly('there', log))]);

  // Then
  assert.deepEqual(log.slice(0, 2).sort(), ['here starts', 'there starts']);
});
