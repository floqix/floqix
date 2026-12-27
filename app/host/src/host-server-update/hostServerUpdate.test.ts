import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockHostServerUpdate } from './mockHostServerUpdate.ts';

test('installs the latest version once for all who ask while it’s being installed', async () => {
  // Given
  const update = new MockHostServerUpdate('1.7.0');

  // When
  await Promise.all([update.install(), update.install()]);

  // Then
  assert.equal(update.installs, 1);
});

test('gives all who ask while it’s being installed the version it is', async () => {
  // Given
  const update = new MockHostServerUpdate('1.7.0');

  // When
  const versions = await Promise.all([update.install(), update.install()]);

  // Then
  assert.deepEqual(versions, ['1.7.0', '1.7.0']);
});

test('installs it again when it’s asked to after an install that failed', async () => {
  // Given
  const update = new MockHostServerUpdate('1.7.0');
  update.failure = new Error('No space left on device');
  await update.install().catch(() => {});
  update.failure = undefined;

  // When
  const version = await update.install();

  // Then
  assert.equal(version, '1.7.0');
});
