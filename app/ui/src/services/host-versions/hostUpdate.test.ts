// Tests for which update a host has (hostUpdate.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostUpdate } from './hostUpdate.ts';

test('a host on an older version has an update to the latest', () => {
  // Given
  const said = { version: '1.6.3', updatesItself: false };

  // When
  const available = HostUpdate.availableFor(said, '1.6.7');

  // Then
  assert.equal(available, '1.6.7');
});

test('a host on the latest version has no update', () => {
  // Given
  const said = { version: '1.6.7', updatesItself: false };

  // When
  const available = HostUpdate.availableFor(said, '1.6.7');

  // Then
  assert.equal(available, undefined);
});

test('a host on a newer version than the latest has no update', () => {
  // Given
  const said = { version: '1.7.0', updatesItself: false };

  // When
  const available = HostUpdate.availableFor(said, '1.6.7');

  // Then
  assert.equal(available, undefined);
});

test('a host server from before versions has an update to the latest', () => {
  // Given
  const said = { updatesItself: false };

  // When
  const available = HostUpdate.availableFor(said, '1.6.7');

  // Then
  assert.equal(available, '1.6.7');
});

test('a host server built by hand has no update', () => {
  // Given
  const said = { version: '', updatesItself: false };

  // When
  const available = HostUpdate.availableFor(said, '1.6.7');

  // Then
  assert.equal(available, undefined);
});

test('a host not yet connected has no update', () => {
  // Given
  const said = undefined;

  // When
  const available = HostUpdate.availableFor(said, '1.6.7');

  // Then
  assert.equal(available, undefined);
});

test('no host has an update while the latest version is unknown', () => {
  // Given
  const latest = undefined;

  // When
  const available = HostUpdate.availableFor({ updatesItself: false }, latest);

  // Then
  assert.equal(available, undefined);
});
