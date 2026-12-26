import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SignInPage } from './signInPage.main.ts';

// The link claude opens in a browser, and the one it prints, as claude 2.1.352 did.
const FOR_A_BROWSER =
  'https://claude.com/cai/oauth/authorize?code=true&client_id=app&response_type=code&redirect_uri=http%3A%2F%2Flocalhost%3A41234%2Fcallback&state=one-time';
const FOR_A_CODE =
  'https://claude.ai/oauth/authorize?code=true&client_id=app&response_type=code&redirect_uri=https%3A%2F%2Fplatform.claude.com%2Foauth%2Fcode%2Fcallback&state=one-time';

test("takes Anthropic's own pages, and no other", () => {
  // Given
  const links = [
    FOR_A_BROWSER,
    FOR_A_CODE,
    'https://console.anthropic.com/oauth/authorize',
    'http://claude.com/cai/oauth/authorize',
    'https://claude.com.example.com/cai/oauth/authorize',
    'https://notclaude.com/cai/oauth/authorize',
    'file:///etc/passwd',
    'not a link',
  ];

  // When
  const taken = links.map((link) => SignInPage.of(link) !== undefined);

  // Then
  assert.deepEqual(taken, [true, true, true, false, false, false, false, false]);
});

test("gives the page's redirect URI, and the state that shows a request there comes from it", () => {
  // Given
  const page = SignInPage.of(FOR_A_BROWSER);

  // When
  const callback = page?.callback();

  // Then
  assert.deepEqual(callback, { redirectUri: new URL('http://localhost:41234/callback'), state: 'one-time' });
});

test('a page that shows a code has no callback on the local machine', () => {
  // Given
  const page = SignInPage.of(FOR_A_CODE);

  // When
  const callback = page?.callback();

  // Then
  assert.equal(callback, undefined);
});

test('finds the link in what claude printed once all of it has come', () => {
  // Given
  const printed = [`Opening browser to sign in…\nIf the browser didn't open, visit:\n${FOR_A_CODE.slice(0, 40)}`, `${FOR_A_CODE.slice(40)}\n`];

  // When
  const links = [SignInPage.linkIn(printed[0]), SignInPage.linkIn(printed.join(''))];

  // Then
  assert.deepEqual(links, [undefined, FOR_A_CODE]);
});
