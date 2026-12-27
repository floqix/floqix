// Tests for showing the browser the previews on hosts (previewServer.main.ts), asked as a
// browser asks.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { PreviewPage, PreviewRequest } from '../../../../../../../../lib/bridge.ts';
import { PreviewDocument } from '../previewDocument.ts';
import { PreviewServer } from './previewServer.main.ts';

const PREVIEW: PreviewRequest = { file: '/workspace/pricing.html', hostId: 1 };

// A server that reads pages with read, closed once the test is done.
function serverOf(t: TestContext, read: (request: PreviewRequest) => Promise<PreviewPage>) {
  const server = new PreviewServer(read);
  t.after(() => server.close());
  return server;
}

test("a preview's URL shows its page, with the policy the side panel gives it", async (t) => {
  // Given
  const server = serverOf(t, async ({ file, hostId }) => ({ html: `<h1>${file} on ${hostId}</h1>` }));
  const url = await server.urlOf(PREVIEW);

  // When
  const text = await (await fetch(url)).text();

  // Then
  assert.equal(text, PreviewDocument.withPolicy('<h1>/workspace/pricing.html on 1</h1>'));
});

test('each request reads the page again, as the file holds it now', async (t) => {
  // Given
  const pages = ['<h1>First</h1>', '<h1>Second</h1>'];
  const server = serverOf(t, async () => ({ html: pages.shift() ?? '' }));
  const url = await server.urlOf(PREVIEW);
  await (await fetch(url)).text();

  // When
  const text = await (await fetch(url)).text();

  // Then
  assert.match(text, /Second/);
});

test('the browser is told to keep no copy, and to keep the page to itself', async (t) => {
  // Given
  const server = serverOf(t, async () => ({ html: '' }));
  const url = await server.urlOf(PREVIEW);

  // When
  const { headers } = await fetch(url);

  // Then
  const said = {
    cache: headers.get('cache-control'),
    referrer: headers.get('referrer-policy'),
    sandboxed: headers.get('content-security-policy')?.startsWith('sandbox '),
    sameOrigin: headers.get('content-security-policy')?.includes('allow-same-origin'),
  };
  assert.deepEqual(said, { cache: 'no-store', referrer: 'no-referrer', sandboxed: true, sameOrigin: false });
});

test('a preview keeps its URL, and another has one of its own', async (t) => {
  // Given
  const server = serverOf(t, async () => ({ html: '' }));
  const url = await server.urlOf(PREVIEW);

  // When
  const others = await Promise.all([{ ...PREVIEW }, { ...PREVIEW, hostId: 2 }].map((preview) => server.urlOf(preview)));

  // Then
  assert.deepEqual(
    others.map((other) => other === url),
    [true, false],
  );
});

test('any other path has nothing', async (t) => {
  // Given
  const server = serverOf(t, async () => ({ html: 'secret' }));
  const url = await server.urlOf(PREVIEW);

  // When
  const response = await fetch(new URL('/workspace/pricing.html', url));

  // Then
  assert.equal(response.status, 404);
});

test("a page on a host the app can't reach says so in its place", async (t) => {
  // Given
  const server = serverOf(t, async () => ({ unavailable: 'offline' }));
  const url = await server.urlOf(PREVIEW);

  // When
  const text = await (await fetch(url)).text();

  // Then
  assert.match(text, /can't reach the machine this page is on/);
});
