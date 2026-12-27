import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SignedOutNotice } from './signedOutNotice.main.ts';

test("tells claude saying it isn't signed in from its other errors", () => {
  // Given
  const errors = [
    'Not logged in · Please run /login',
    'OAuth token revoked · Please run /login',
    'Please run /login · API Error: 401 Invalid authentication credentials',
    'Failed to authenticate. API Error: 401 Invalid authentication credentials',
    'Failed to authenticate: OAuth session expired and could not be refreshed',
    'API Error: 529 Overloaded',
    'claude exited with code 1 without replying.',
  ];

  // When
  const matching = errors.map((error) => SignedOutNotice.matches(error));

  // Then
  assert.deepEqual(matching, [true, true, true, true, true, false, false]);
});

test("leaves claude to say that a token in its environment no longer works, as signing in wouldn't help", () => {
  // Given
  const error = 'Failed to authenticate: OAuth token revoked. Set CLAUDE_CODE_OAUTH_TOKEN to a new token from `claude setup-token`, or unset it and run `claude auth login`.';

  // When
  const matches = SignedOutNotice.matches(error);

  // Then
  assert.equal(matches, false);
});
