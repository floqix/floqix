import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PublishedHostVersion } from './publishedHostVersion.main.ts';

test('takes the version the website published, for an app that speaks its protocol', () => {
  // Given
  const published = { version: '1.6.7', protocol: 1 };

  // When
  const version = PublishedHostVersion.usable(published, 1);

  // Then
  assert.equal(version, '1.6.7');
});

test('takes no version that speaks another protocol than the app', () => {
  // Given
  const published = { version: '1.7.0', protocol: 2 };

  // When
  const version = PublishedHostVersion.usable(published, 1);

  // Then
  assert.equal(version, null);
});

test('takes no version from what isn’t one', () => {
  // Given
  const published = [null, 'x', {}, { version: 7, protocol: 1 }, { version: 'latest', protocol: 1 }];

  // When
  const versions = published.map((each) => PublishedHostVersion.usable(each, 1));

  // Then
  assert.deepEqual(versions, [null, null, null, null, null]);
});
