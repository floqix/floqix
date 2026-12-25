import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SignedOutNotice } from './signedOutNotice.main.ts';

test("tells claude saying it isn't signed in from its other errors", () => {
  // Given
  const errors = [
    'Not logged in · Please run /login',
    'OAuth token revoked · Please run /login',
    'Please run /login · API Error: 401 Invalid authentication credentials',
    'API Error: 529 Overloaded',
    'claude exited with code 1 without replying.',
  ];

  // When
  const matching = errors.map((error) => SignedOutNotice.matches(error));

  // Then
  assert.deepEqual(matching, [true, true, true, false, false]);
});
