import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Protocol } from '../../../../../host/src/protocol/protocol.ts';
import { HostProcessNames } from './hostProcessNames.main.ts';

// A folder of the test's own, as the app's data folder, deleted once the test is done.
function dataFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-names-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

test("a new name says what the process is for, after this copy of the app's mark", () => {
  // Given
  const names = new HostProcessNames('0123abcd');

  // When
  const name = names.newName('tab3');

  // Then
  assert.match(name, /^floqix-0123abcd-tab3-[0-9a-f]{6}$/);
});

test("the host server takes each new name (see Protocol.PROCESS_NAME)", () => {
  // Given
  const names = new HostProcessNames('0123abcd');

  // When
  const name = names.newName('tab145');

  // Then
  assert.equal(Protocol.PROCESS_NAME.test(name), true);
});

test("tells its own processes from another copy of the app's, as on another machine", () => {
  // Given
  const own = new HostProcessNames('0123abcd');
  const others = new HostProcessNames('fedcba98');

  // When
  const ownership = [own.newName('tab1'), others.newName('tab1'), 'probe-1'].map((name) => own.isOwn(name));

  // Then
  assert.deepEqual(ownership, [true, false, false]);
});

test('keeps its mark in the data folder, so the app tells its processes apart after a restart', (t) => {
  // Given
  const folder = dataFolder(t);
  const before = HostProcessNames.inFolder(folder).newName('tab1');

  // When
  const after = HostProcessNames.inFolder(folder);

  // Then
  assert.equal(after.isOwn(before), true);
});
