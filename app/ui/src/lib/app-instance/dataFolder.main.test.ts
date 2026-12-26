import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { DataFolder } from './dataFolder.main.ts';

// A folder of the test's own that stands for appData, the system's folder for apps'
// data, removed once the test is over.
function appDataFolder(t: TestContext) {
  const appData = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-data-folder-'));
  t.after(() => fs.rmSync(appData, { recursive: true, force: true }));
  return appData;
}

// Makes a data folder named name in appData, with a sessions file in it.
function makeFolder(appData: string, name: string, tabs: string) {
  fs.mkdirSync(path.join(appData, name, 'sessions'), { recursive: true });
  fs.writeFileSync(path.join(appData, name, 'sessions', 'tabs.json'), tabs);
}

// The data folders in appData, each with what its sessions file holds.
function dataFolders(appData: string) {
  return Object.fromEntries(fs.readdirSync(appData).map((name) => [name, fs.readFileSync(path.join(appData, name, 'sessions', 'tabs.json'), 'utf8')]));
}

test('moves the data over from the old name when the new one has none yet', (t) => {
  // Given
  const appData = appDataFolder(t);
  makeFolder(appData, 'agentic-ide', 'old tabs');

  // When
  DataFolder.take(appData, 'floqix');

  // Then
  assert.deepEqual(dataFolders(appData), { floqix: 'old tabs' });
});

test('gives the new folder once it has moved the data over', (t) => {
  // Given
  const appData = appDataFolder(t);
  makeFolder(appData, 'agentic-ide', 'old tabs');

  // When
  const folder = DataFolder.take(appData, 'floqix');

  // Then
  assert.equal(folder, path.join(appData, 'floqix'));
});

test("moves a copy's folder over under its instance's name, and only the copy's", (t) => {
  // Given
  const appData = appDataFolder(t);
  makeFolder(appData, 'agentic-ide-canary', 'canary tabs');
  makeFolder(appData, 'agentic-ide', 'old tabs');

  // When
  DataFolder.take(appData, 'floqix', 'canary');

  // Then
  assert.deepEqual(dataFolders(appData), { 'floqix-canary': 'canary tabs', 'agentic-ide': 'old tabs' });
});

test("gives a copy's folder under its instance's name", (t) => {
  // Given
  const appData = appDataFolder(t);
  makeFolder(appData, 'agentic-ide-canary', 'canary tabs');
  makeFolder(appData, 'agentic-ide', 'old tabs');

  // When
  const folder = DataFolder.take(appData, 'floqix', 'canary');

  // Then
  assert.equal(folder, path.join(appData, 'floqix-canary'));
});

test('leaves the old folder alone, and the new one as it is, once the new one exists', (t) => {
  // Given
  const appData = appDataFolder(t);
  makeFolder(appData, 'agentic-ide', 'old tabs');
  makeFolder(appData, 'floqix', 'new tabs');

  // When
  DataFolder.take(appData, 'floqix');

  // Then
  assert.deepEqual(dataFolders(appData), { 'agentic-ide': 'old tabs', floqix: 'new tabs' });
});

test('keeps the new folder once it exists', (t) => {
  // Given
  const appData = appDataFolder(t);
  makeFolder(appData, 'agentic-ide', 'old tabs');
  makeFolder(appData, 'floqix', 'new tabs');

  // When
  const folder = DataFolder.take(appData, 'floqix');

  // Then
  assert.equal(folder, path.join(appData, 'floqix'));
});

test('gives the new folder when there is no data yet', (t) => {
  // Given
  const appData = appDataFolder(t);

  // When
  const folder = DataFolder.take(appData, 'floqix');

  // Then
  assert.equal(folder, path.join(appData, 'floqix'));
});

test('makes no folder when there is no data yet', (t) => {
  // Given
  const appData = appDataFolder(t);

  // When
  DataFolder.take(appData, 'floqix');

  // Then
  assert.deepEqual(dataFolders(appData), {});
});

test('stays on the old folder when the move fails', (t) => {
  // Given
  const appData = appDataFolder(t);
  makeFolder(appData, 'agentic-ide', 'old tabs');
  // The new name's parent folder doesn't exist, so the move can't go there.
  const missing = path.join('no-such-folder', 'floqix');
  // The failed move is logged, which the test keeps off its output.
  t.mock.method(console, 'error', () => {});

  // When
  const folder = DataFolder.take(appData, missing);

  // Then
  assert.equal(folder, path.join(appData, 'agentic-ide'));
});

test('leaves the data in the old folder when the move fails', (t) => {
  // Given
  const appData = appDataFolder(t);
  makeFolder(appData, 'agentic-ide', 'old tabs');
  // The new name's parent folder doesn't exist, so the move can't go there.
  const missing = path.join('no-such-folder', 'floqix');
  // The failed move is logged, which the test keeps off its output.
  t.mock.method(console, 'error', () => {});

  // When
  DataFolder.take(appData, missing);

  // Then
  assert.deepEqual(dataFolders(appData), { 'agentic-ide': 'old tabs' });
});
