// Tests for DnsLabels (dnsLabels.ts), which reads the labels of a name in a DNS message. They
// change nothing, so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DnsLabels } from './dnsLabels.ts';

// The labels left to read.
function rest(labels: DnsLabels) {
  const read = [];
  while (labels.hasNextLabel()) read.push(labels.nextLabel());
  return read;
}

test("reads each of a name's labels, from where the name starts", () => {
  // Given
  const message = Buffer.from('xx\x03www\x06floqix\x03com\x00yy', 'latin1');

  // When
  const labels = rest(new DnsLabels(message, 2));

  // Then
  assert.deepEqual(labels, ['www', 'floqix', 'com']);
});

test('ends after the 0 that follows the last label', () => {
  // Given
  const message = Buffer.from('xx\x03com\x00yy', 'latin1');
  const labels = new DnsLabels(message, 2);

  // When
  rest(labels);

  // Then
  assert.equal(message.toString('latin1', labels.end()), 'yy');
});

test('the root, a name without labels, has none to read', () => {
  // Given
  const message = Buffer.from('\x00yy', 'latin1');

  // When
  const labels = rest(new DnsLabels(message, 0));

  // Then
  assert.deepEqual(labels, []);
});
