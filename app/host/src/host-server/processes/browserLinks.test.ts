import assert from 'node:assert/strict';
import { once } from 'node:events';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { test, type TestContext } from 'node:test';
import { BrowserLinks } from './browserLinks.ts';
import { Refusal } from '../../protocol/refusal.ts';
import { ThrownError } from '../../test-helpers/thrownError.ts';

// A process that waits for an OAuth callback on localhost, as claude does while it's
// signed in, and redirects the browser on to a page of its own, saying what the browser
// brought it. Gives the port it listens on. It's closed when the test t ends.
async function waitingProcess(t: TestContext) {
  const waiting = http.createServer((request, response) => {
    response.writeHead(302, { location: `https://example.com/done?from=${encodeURIComponent(request.url ?? '')}`, 'content-type': 'text/plain' });
    response.end('Signed in.');
  });
  waiting.listen(0, '127.0.0.1');
  await once(waiting, 'listening');
  t.after(() => waiting.close());
  // A server that listens at a port has an address of this kind.
  return (waiting.address() as AddressInfo).port;
}

// A link to sign in with, which redirects the browser back to redirectUri.
function linkBackTo(redirectUri: string) {
  return `https://example.com/sign-in?state=abc&redirect_uri=${encodeURIComponent(redirectUri)}`;
}

test("goes to where a link redirects the browser back, and gives the process's response", async (t) => {
  // Given
  const port = await waitingProcess(t);
  const links = new BrowserLinks();
  links.add(linkBackTo(`http://localhost:${port}/callback`));

  // When
  const response = await links.visit(`http://localhost:${port}/callback?code=one-time`);

  // Then
  const expected = { status: 302, location: 'https://example.com/done?from=%2Fcallback%3Fcode%3Done-time', type: 'text/plain', text: 'Signed in.' };
  assert.deepEqual(response, expected);
});

test('goes nowhere that no link redirects the browser to', () => {
  // Given
  const links = new BrowserLinks();
  links.add(linkBackTo('http://localhost:4000/callback'));
  links.add(linkBackTo('https://example.com/callback'));
  links.add(linkBackTo('http://10.0.0.7:4000/callback'));
  links.add('https://example.com/a-page');
  const elsewhere = [
    'http://localhost:4001/callback',
    'http://localhost:4000/other',
    'https://localhost:4000/callback',
    'http://127.0.0.1:4000/callback',
    'https://example.com/callback',
    'http://10.0.0.7:4000/callback',
    'https://example.com/a-page',
    'not a URL',
  ];

  // When
  const rejected = elsewhere.filter((url) => ThrownError.of(() => links.visit(url)) instanceof Refusal);

  // Then
  assert.deepEqual(rejected, elsewhere);
});

test('says so when the process waits there no more, without what the browser brought', async () => {
  // Given
  const links = new BrowserLinks();
  // Nothing listens at port 1.
  links.add(linkBackTo('http://localhost:1/callback'));

  // When
  const visit = links.visit('http://localhost:1/callback?code=one-time');

  // Then
  await assert.rejects(visit, new Refusal('Nothing answers at localhost:1 there.'));
});

test('takes only pages on the web', () => {
  // Given
  const links = new BrowserLinks();
  const others = ['file:///etc/passwd', 'javascript:alert(1)', 'example.com', ''];

  // When
  const rejected = others.filter((link) => ThrownError.of(() => links.add(link)) instanceof Refusal);

  // Then
  assert.deepEqual(rejected, others);
});
