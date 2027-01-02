// Tests for what the app knows of one copy in a project's .floqix folder (knownCopy.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { CopyStates } from '../../../copy-state/copyStates.ts';
import { KnownCopy } from './knownCopy.main.ts';

// When each test has the app write the copy, a Date.now() time.
const NOW = Date.UTC(2027, 0, 1, 12);

// A copy that the app knows nothing of yet, at NOW.
function copyAt(t: TestContext) {
  t.mock.timers.enable({ apis: ['Date'], now: NOW });
  return new KnownCopy('skills/deploy');
}

test("says nothing of when it was last synced until that's known", (t) => {
  // Given
  const copy = copyAt(t);

  // When
  const checked = copy.in(CopyStates.OFFLINE);

  // Then
  assert.deepEqual(checked, { id: 'skills/deploy', state: 'offline' });
});

test('was last synced as the app wrote it', (t) => {
  // Given
  const copy = copyAt(t);

  // When
  copy.written();

  // Then
  assert.deepEqual(copy.in(CopyStates.SYNCED), { id: 'skills/deploy', state: 'synced', syncedAt: NOW });
});

test('was last synced when the folder says, which goes before when the app wrote it', (t) => {
  // Given
  const copy = copyAt(t);
  copy.written();

  // When
  copy.found('2026-12-30T10:00:00.000Z');

  // Then
  assert.equal(copy.in(CopyStates.OLDER).syncedAt, Date.UTC(2026, 11, 30, 10));
});

test("no longer says when it was last synced once it's deleted", (t) => {
  // Given
  const copy = copyAt(t);
  copy.written();

  // When
  copy.deleted();

  // Then
  assert.equal(copy.in(CopyStates.OFF).syncedAt, undefined);
});

test('is to be written anew until the app has written it', (t) => {
  // Given
  const copy = copyAt(t);
  copy.renew();
  const before = copy.isToRenew();

  // When
  copy.written();

  // Then
  assert.deepEqual([before, copy.isToRenew()], [true, false]);
});

test('counts as not copied until the app has written it', (t) => {
  // Given
  const copy = copyAt(t);
  copy.notCopied();
  const before = copy.isUncopied();

  // When
  copy.written();

  // Then
  assert.deepEqual([before, copy.isUncopied()], [true, false]);
});

test('was written after a time before the app wrote it, and not after that one', (t) => {
  // Given
  const copy = copyAt(t);
  const before = copy.wasWrittenAfter(0);

  // When
  copy.written();

  // Then
  assert.deepEqual([before, copy.wasWrittenAfter(NOW - 1), copy.wasWrittenAfter(NOW)], [false, true, false]);
});

test("says why it couldn't be written the last time, however it compares with yours", (t) => {
  // Given
  const copy = copyAt(t);
  copy.notWritten('no space left on device');

  // When
  const checked = copy.compared(CopyStates.OLDER);

  // Then
  assert.deepEqual(checked, { id: 'skills/deploy', state: 'failed', problem: 'no space left on device' });
});

test("no longer says why once it's the same as yours after all", (t) => {
  // Given
  const copy = copyAt(t);
  copy.notWritten('no space left on device');
  copy.compared(CopyStates.SYNCED);

  // When
  const checked = copy.compared(CopyStates.EDITED);

  // Then
  assert.deepEqual(checked, { id: 'skills/deploy', state: 'edited' });
});
