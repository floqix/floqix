// Tests for asking how the copies in your projects are (checkedCopies.ts), with a main process
// that only records what it's asked. npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { CheckedCopy } from '../../../../lib/bridge.ts';
import { CheckedCopies } from './checkedCopies.ts';
import { RecordingCopyBridge } from './recordingCopyBridge.ts';

const DEPLOY = 'skills/deploy';
const SYNCED: CheckedCopy = { id: DEPLOY, state: 'synced', syncedAt: 1000 };
const EDITED: CheckedCopy = { id: DEPLOY, state: 'edited', syncedAt: 1000 };

// Lets every answer that has come be taken in.
function taken() {
  return new Promise<void>((resolve) => setImmediate(resolve));
}

// The copies, as the main process that they're given with says them.
function copiesAndBridge() {
  const bridge = new RecordingCopyBridge();
  return { bridge, copies: new CheckedCopies(bridge) };
}

// Keeps what's logged of a request that fails out of the test run's output.
function quiet(t: TestContext) {
  t.mock.method(console, 'error', () => undefined);
}

test('it asks each project about everything it follows, all at once', () => {
  // Given
  const { bridge, copies } = copiesAndBridge();

  // When
  copies.follow([DEPLOY, 'skills/release-notes'], [1, 2]);

  // Then
  assert.deepEqual(bridge.asked, ['check project 1: skills/deploy, skills/release-notes', 'check project 2: skills/deploy, skills/release-notes']);
});

test('it asks nothing while it has nothing to follow', () => {
  // Given
  const { bridge, copies } = copiesAndBridge();

  // When
  copies.follow([], [1, 2]);

  // Then
  assert.deepEqual(bridge.asked, []);
});

test('what was last said of a copy stays until the next answer comes', async () => {
  // Given
  const { bridge, copies } = copiesAndBridge();
  bridge.has(1, SYNCED);
  copies.follow([DEPLOY], [1]);
  await taken();
  bridge.has(1, EDITED);

  // When
  copies.checkAgain();
  const before = copies.lastSaid(DEPLOY, 1);
  await taken();

  // Then
  assert.deepEqual([before, copies.lastSaid(DEPLOY, 1)], [SYNCED, EDITED]);
});

test('nothing is known any more of a copy that the next answer says nothing of', async () => {
  // Given
  const { bridge, copies } = copiesAndBridge();
  bridge.has(1, SYNCED);
  copies.follow([DEPLOY], [1]);
  await taken();
  bridge.has(1);

  // When
  bridge.tellCopied(1);
  await taken();

  // Then
  assert.equal(copies.lastSaid(DEPLOY, 1), undefined);
});

test('however often it is told to check again while a check is under way, it asks once more, after it', async () => {
  // Given
  const { bridge, copies } = copiesAndBridge();
  copies.follow([DEPLOY], [1]);

  // When
  copies.checkAgain();
  copies.checkAgain();
  copies.checkAgain();
  const during = bridge.asked.length;
  await taken();

  // Then
  assert.deepEqual({ during, after: bridge.asked.length }, { during: 1, after: 2 });
});

test('a resync asked for while a check is under way goes before the next check', async () => {
  // Given
  const { bridge, copies } = copiesAndBridge();
  copies.follow([DEPLOY], [1]);
  copies.checkAgain();

  // When
  await copies.resync(DEPLOY, [1]);
  await taken();

  // Then
  assert.deepEqual(bridge.asked, ['check project 1: skills/deploy', 'resync project 1: skills/deploy', 'check project 1: skills/deploy']);
});

test('a check that waits for the one under way asks about what is followed by then', async () => {
  // Given
  const { bridge, copies } = copiesAndBridge();
  copies.follow([DEPLOY], [1]);

  // When
  copies.follow(['plugins/review@acme'], [1]);
  await taken();

  // Then
  assert.deepEqual(bridge.asked, ['check project 1: skills/deploy', 'check project 1: plugins/review@acme']);
});

test('it asks a project again once Floqix has copied there, and passes over one it does not follow', async () => {
  // Given
  const { bridge, copies } = copiesAndBridge();
  copies.follow([DEPLOY], [1, 2]);
  await taken();
  bridge.asked.length = 0;

  // When
  bridge.tellCopied(2);
  bridge.tellCopied(3);

  // Then
  assert.deepEqual(bridge.asked, ['check project 2: skills/deploy']);
});

test('once it no longer follows the copies, it asks nothing more by itself', () => {
  // Given
  const { bridge, copies } = copiesAndBridge();
  const stop = copies.follow([DEPLOY], [1]);
  bridge.asked.length = 0;

  // When
  stop();
  bridge.tellCopied(1);

  // Then
  assert.deepEqual(bridge.asked, []);
});

test('once it no longer follows the copies, it drops the check that waits for the one under way', async () => {
  // Given
  const { bridge, copies } = copiesAndBridge();
  const stop = copies.follow([DEPLOY], [1]);
  copies.checkAgain();

  // When
  stop();
  await taken();

  // Then
  assert.deepEqual(bridge.asked, ['check project 1: skills/deploy']);
});

test('an answer that never comes leaves what was last said of the copy', async (t) => {
  // Given
  quiet(t);
  const { bridge, copies } = copiesAndBridge();
  bridge.has(1, SYNCED);
  copies.follow([DEPLOY], [1]);
  await taken();
  bridge.broken.add(1);

  // When
  copies.checkAgain();
  await taken();

  // Then
  assert.deepEqual(copies.lastSaid(DEPLOY, 1), SYNCED);
});

test('a copy is being synced from when you ask until the answer comes', async () => {
  // Given
  const { copies } = copiesAndBridge();

  // When
  const resyncing = copies.resync(DEPLOY, [1]);
  const during = [copies.isSyncing(DEPLOY, 1), copies.isSyncing(DEPLOY, 2)];
  await resyncing;

  // Then
  assert.deepEqual({ during, after: copies.isSyncing(DEPLOY, 1) }, { during: [true, false], after: false });
});

test('a resync says what came of it in each project', async () => {
  // Given
  const { bridge, copies } = copiesAndBridge();
  bridge.failing.set(2, 'The disk is full.');

  // When
  await copies.resync(DEPLOY, [1, 2]);

  // Then
  const expected = [
    { id: DEPLOY, state: 'synced', syncedAt: RecordingCopyBridge.RESYNCED_AT },
    { id: DEPLOY, state: 'failed', problem: 'The disk is full.' },
  ];
  assert.deepEqual([copies.lastSaid(DEPLOY, 1), copies.lastSaid(DEPLOY, 2)], expected);
});

test("a resync that nobody answers has failed, with when the copy was last synced still known", async (t) => {
  // Given
  quiet(t);
  const { bridge, copies } = copiesAndBridge();
  bridge.has(1, SYNCED);
  copies.follow([DEPLOY], [1]);
  await taken();
  bridge.broken.add(1);

  // When
  await copies.resync(DEPLOY, [1]);

  // Then
  assert.deepEqual(copies.lastSaid(DEPLOY, 1), { id: DEPLOY, state: 'failed', syncedAt: 1000, problem: "Floqix couldn't copy it." });
});
