// Tests for what's taken as a pairing code (pairingCode.ts). Those for its proof are with the
// codes that a host keeps (pairingCodes.test.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PairingCode } from './pairingCode.ts';

const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';

test('takes a code of 16 bytes in hex, its spaces trimmed, and nothing else', () => {
  // Given
  const texts = [CODE, ` ${CODE}\r\n`, CODE.toUpperCase(), CODE.slice(1), `${CODE}0`, `${CODE} rm -rf /`, ''];

  // When
  const codes = texts.map(PairingCode.of);

  // Then
  assert.deepEqual(codes, [CODE, CODE, null, null, null, null, null]);
});
