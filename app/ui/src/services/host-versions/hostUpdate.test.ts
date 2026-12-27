// Tests for which update a host has (hostUpdate.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostUpdate } from './hostUpdate.ts';

test('a host on an older version has an update to the latest', () => {
  // Given
  const version = '1.6.3';

  // When
  const available = HostUpdate.availableFor('1.6.7', version);

  // Then
  assert.equal(available, '1.6.7');
});

test('a host on the latest version has no update', () => {
  // Given
  const version = '1.6.7';

  // When
  const available = HostUpdate.availableFor('1.6.7', version);

  // Then
  assert.equal(available, undefined);
});

test('a host on a newer version than the latest has no update', () => {
  // Given
  const version = '1.7.0';

  // When
  const available = HostUpdate.availableFor('1.6.7', version);

  // Then
  assert.equal(available, undefined);
});

test('a host server from before versions has an update to the latest', () => {
  // Given
  const version = null;

  // When
  const available = HostUpdate.availableFor('1.6.7', version);

  // Then
  assert.equal(available, '1.6.7');
});

test('a host server built by hand has no update', () => {
  // Given
  const version = '';

  // When
  const available = HostUpdate.availableFor('1.6.7', version);

  // Then
  assert.equal(available, undefined);
});

test('a host not yet connected has no update', () => {
  // Given
  const version = undefined;

  // When
  const available = HostUpdate.availableFor('1.6.7', version);

  // Then
  assert.equal(available, undefined);
});

test('no host has an update while the latest version is unknown', () => {
  // Given
  const latest = undefined;

  // When
  const available = HostUpdate.availableFor(latest, null);

  // Then
  assert.equal(available, undefined);
});
