import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSignIn } from './hostSignIn.main.ts';

test("claude saying it isn't signed in in a container becomes how to sign it in there", () => {
  // Given
  const error = 'Not logged in · Please run /login';

  // When
  const explained = HostSignIn.explained(error, { name: 'build-box' });

  // Then
  const expected =
    "Claude isn't signed in on build-box. To sign it in, run docker exec -it floqix claude on build-box and follow its sign-in, then send your message again.";
  assert.equal(explained, expected);
});

test("claude saying it isn't signed in on a Linux host becomes how to sign it in in a terminal there", () => {
  // Given
  const error = 'Not logged in · Please run /login';

  // When
  const explained = HostSignIn.explained(error, { name: 'build-box', linux: { user: 'me', port: 22 } });

  // Then
  const expected =
    "Claude isn't signed in on build-box. To sign it in, run claude auth login on build-box and follow its sign-in, then send your message again.";
  assert.equal(explained, expected);
});

test("any other error from claude on a host stays as it is", () => {
  // Given
  const error = 'API Error: 529 Overloaded';

  // When
  const explained = HostSignIn.explained(error, { name: 'build-box' });

  // Then
  assert.equal(explained, error);
});
