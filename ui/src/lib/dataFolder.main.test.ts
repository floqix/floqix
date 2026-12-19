import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { DataFolder } from './dataFolder.main.ts';

let appData: string;

beforeEach(() => {
  appData = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-data-folder-'));
});

afterEach(() => {
  fs.rmSync(appData, { recursive: true, force: true });
});

// Makes a data folder named name in appData, with a sessions file in it.
function makeFolder(name: string, tabs: string) {
  fs.mkdirSync(path.join(appData, name, 'sessions'), { recursive: true });
  fs.writeFileSync(path.join(appData, name, 'sessions', 'tabs.json'), tabs);
}

function tabsIn(name: string) {
  return fs.readFileSync(path.join(appData, name, 'sessions', 'tabs.json'), 'utf8');
}

test('moves the data over from the old name when the new one has none yet', () => {
  makeFolder('agentic-ide', 'old tabs');
  assert.equal(DataFolder.take(appData, 'floqix'), path.join(appData, 'floqix'));
  assert.equal(tabsIn('floqix'), 'old tabs');
  assert.equal(fs.existsSync(path.join(appData, 'agentic-ide')), false);
});

test("moves a copy's folder over under its instance's name", () => {
  makeFolder('agentic-ide-canary', 'canary tabs');
  makeFolder('agentic-ide', 'old tabs');
  assert.equal(DataFolder.take(appData, 'floqix', 'canary'), path.join(appData, 'floqix-canary'));
  assert.equal(tabsIn('floqix-canary'), 'canary tabs');
  assert.equal(tabsIn('agentic-ide'), 'old tabs');
});

test('keeps the new folder, and leaves the old one alone, once the new one exists', () => {
  makeFolder('agentic-ide', 'old tabs');
  makeFolder('floqix', 'new tabs');
  assert.equal(DataFolder.take(appData, 'floqix'), path.join(appData, 'floqix'));
  assert.equal(tabsIn('floqix'), 'new tabs');
  assert.equal(tabsIn('agentic-ide'), 'old tabs');
});

test('gives the new folder when there is no data yet', () => {
  assert.equal(DataFolder.take(appData, 'floqix'), path.join(appData, 'floqix'));
  assert.equal(fs.existsSync(path.join(appData, 'floqix')), false);
});

test('stays on the old folder when the move fails', () => {
  makeFolder('agentic-ide', 'old tabs');
  // The new name's parent folder doesn't exist, so the move can't go there.
  const missing = path.join('no-such-folder', 'floqix');
  const errors = console.error;
  console.error = () => {};
  try {
    assert.equal(DataFolder.take(appData, missing), path.join(appData, 'agentic-ide'));
  } finally {
    console.error = errors;
  }
  assert.equal(tabsIn('agentic-ide'), 'old tabs');
});
