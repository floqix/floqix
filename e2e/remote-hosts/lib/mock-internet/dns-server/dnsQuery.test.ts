// Tests for the queries that hosts ask the mock DNS server (dnsQuery.ts). They change
// nothing, so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DnsQuery } from './dnsQuery.ts';

// A query with the ID 0x1234 for the record of type (1 for IPv4, 28 for IPv6) of
// Floqix.com, as a DNS library sends one.
function queryFor(type: number) {
  const header = Buffer.from([0x12, 0x34, 0x01, 0x00, 0, 1, 0, 0, 0, 0, 0, 0]);
  return Buffer.concat([header, Buffer.from('\x06Floqix\x03com\x00', 'latin1'), Buffer.from([0, type, 0, 1])]);
}

test('reads the name asked for, in lower case', () => {
  // Given
  const message = queryFor(1);

  // When
  const { name } = new DnsQuery(message);

  // Then
  assert.equal(name, 'floqix.com');
});

test('answers with the address, after the question it was asked', () => {
  // Given
  const message = queryFor(1);

  // When
  const answer = new DnsQuery(message).answerWith('10.77.3.1');

  // Then
  const header = Buffer.from([0x12, 0x34, 0x81, 0x80, 0, 1, 0, 1, 0, 0, 0, 0]);
  const record = Buffer.from([0xc0, 0x0c, 0, 1, 0, 1, 0, 0, 0, 1, 0, 4, 10, 77, 3, 1]);
  assert.deepEqual(answer, Buffer.concat([header, message.subarray(12), record]));
});

test('has no IPv6 address for a name that has an IPv4 one', () => {
  // Given
  const message = queryFor(28);

  // When
  const answer = new DnsQuery(message).answerWith('10.77.3.1');

  // Then
  const header = Buffer.from([0x12, 0x34, 0x81, 0x80, 0, 1, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(answer, Buffer.concat([header, message.subarray(12)]));
});

test("says that there's no such name", () => {
  // Given
  const message = queryFor(1);

  // When
  const answer = new DnsQuery(message).answerUnknown();

  // Then
  const header = Buffer.from([0x12, 0x34, 0x81, 0x83, 0, 1, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(answer, Buffer.concat([header, message.subarray(12)]));
});
