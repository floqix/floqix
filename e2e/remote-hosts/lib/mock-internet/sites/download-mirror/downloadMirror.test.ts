// Tests for the mirror of a site that hosts download from (downloadMirror.ts), of a server of
// the test's own in place of a real site. They need no host, so they run anywhere, with npm
// test.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import http, { type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { text } from 'node:stream/consumers';
import { test, type TestContext } from 'node:test';
import { SiteRequest } from '../../siteRequest.ts';

const FILE = 'What the hosts download.';

// The mirror keeps its downloads in the runner's temporary folder, which it finds as it's
// loaded, so it gets one of the test's own first.
process.env.RUNNER_TEMP = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-mirror-'));
const { DownloadMirror } = await import('./downloadMirror.ts');

// What a host gets that asks the mirror for a file of a site that answers its first request as
// first does, and each after with the file.
async function mirrored(t: TestContext, first: (response: ServerResponse) => void) {
  const answers = [first];
  const site = http.createServer((_request, response) => {
    const answer = answers.shift();
    if (answer) answer(response);
    else response.end(FILE);
  });
  site.listen(0, '127.0.0.1');
  await once(site, 'listening');
  t.after(() => {
    site.close();
    fs.rmSync(process.env.RUNNER_TEMP ?? '', { recursive: true, force: true });
  });
  // As the server listens on a port, its address is one.
  const { port } = site.address() as AddressInfo;
  // All that a SiteRequest reads of a request.
  const asked = Object.assign(Readable.from([]), { method: 'GET', url: `http://127.0.0.1:${port}/file`, headers: { host: '127.0.0.1' } }) as unknown as IncomingMessage;
  const answer = await new DownloadMirror('127.0.0.1').answer(await SiteRequest.read(asked));
  return text(answer.stream());
}

test('a download that the site drops the connection of is tried again', async (t) => {
  // Given
  const drop = (response: ServerResponse) => response.destroy();

  // When
  const file = await mirrored(t, drop);

  // Then
  assert.equal(file, FILE);
});

test('a download that is cut off is tried again from its start', async (t) => {
  // Given
  const cutOff = (response: ServerResponse) => {
    response.writeHead(200, { 'content-length': FILE.length });
    response.write(FILE.slice(0, 5), () => response.destroy());
  };

  // When
  const file = await mirrored(t, cutOff);

  // Then
  assert.equal(file, FILE);
});
