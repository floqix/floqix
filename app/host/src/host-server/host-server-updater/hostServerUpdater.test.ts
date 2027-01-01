import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockHostServerUpdater } from './mockHostServerUpdater.ts';

test('installs the latest version once for all who ask while it’s being installed', async () => {
  // Given
  const updater = new MockHostServerUpdater('1.7.0');

  // When
  await Promise.all([updater.install(), updater.install()]);

  // Then
  assert.equal(updater.installs, 1);
});

test('gives all who ask while it’s being installed the version it is', async () => {
  // Given
  const updater = new MockHostServerUpdater('1.7.0');

  // When
  const versions = await Promise.all([updater.install(), updater.install()]);

  // Then
  assert.deepEqual(versions, ['1.7.0', '1.7.0']);
});

test('installs it again when it’s asked to after an install that failed', async () => {
  // Given
  const updater = new MockHostServerUpdater('1.7.0');
  updater.failure = new Error('No space left on device');
  await updater.install().catch(() => {});
  updater.failure = undefined;

  // When
  const version = await updater.install();

  // Then
  assert.equal(version, '1.7.0');
});
