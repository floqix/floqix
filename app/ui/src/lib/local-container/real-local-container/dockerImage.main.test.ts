// Tests for downloading an image over Docker's API (dockerImage.main.ts), with a mock of the
// API that answers as Docker 29 does: what it asks for, handing on what Docker says as it
// goes, and what it makes of a download that doesn't come. npm test runs them. They run no
// docker, which a machine that runs them may not have.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import http, { type RequestListener } from 'node:http';
import net, { type AddressInfo } from 'node:net';
import { test, type TestContext } from 'node:test';
import type { PullLine } from '../interfaces/PullLine.main.ts';
import { DockerImage } from './dockerImage.main.ts';

// A connection to a mock of Docker's API, which answers each request with answer, and goes
// once the test t ends.
async function dockerThat(t: TestContext, answer: RequestListener) {
  const server = http.createServer(answer).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  // A server that listens at a port has an address object, never a path or null.
  const { port } = server.address() as AddressInfo;
  return net.connect(port, '127.0.0.1');
}

test('asks Docker for the image by its name and its tag', async (t) => {
  // Given
  const asked: string[] = [];
  const connection = await dockerThat(t, (request, response) => {
    asked.push(`${request.method} ${request.url}`);
    response.end();
  });

  // When
  await new DockerImage('ghcr.io/floqix/floqix', 'latest').downloadOver(connection, () => {});

  // Then
  assert.deepEqual(asked, ['POST /images/create?fromImage=ghcr.io%2Ffloqix%2Ffloqix&tag=latest']);
});

test('hands on each line Docker says, even one that comes in pieces', async (t) => {
  // Given
  const connection = await dockerThat(t, async (_request, response) => {
    response.write('{"status":"Pulling from floqix/floqix","id":"latest"}\r\n{"status":"Downl');
    await new Promise((resolve) => setTimeout(resolve, 20));
    response.end('oading","progressDetail":{"current":1,"total":2},"id":"a"}\r\n');
  });
  const lines: PullLine[] = [];

  // When
  await new DockerImage('ghcr.io/floqix/floqix', 'latest').downloadOver(connection, (line) => lines.push(line));

  // Then
  assert.deepEqual(lines, [
    { status: 'Pulling from floqix/floqix', id: 'latest' },
    { status: 'Downloading', progressDetail: { current: 1, total: 2 }, id: 'a' },
  ]);
});

test('rejects with what Docker says when it turns the download down', async (t) => {
  // Given
  const connection = await dockerThat(t, (_request, response) => {
    response.writeHead(404, { 'Content-Type': 'application/json' }).end('{"message":"ghcr.io/floqix/floqix:none: not found"}\n');
  });

  // When
  const pulling = new DockerImage('ghcr.io/floqix/floqix', 'none').downloadOver(connection, () => {});

  // Then
  await assert.rejects(pulling, { message: 'ghcr.io/floqix/floqix:none: not found' });
});

test('rejects with what stops the download partway', async (t) => {
  // Given
  const connection = await dockerThat(t, (_request, response) => {
    response.end('{"status":"Pulling fs layer","id":"a"}\r\n{"errorDetail":{"message":"no space left on device"},"error":"no space left on device"}\r\n');
  });

  // When
  const pulling = new DockerImage('ghcr.io/floqix/floqix', 'latest').downloadOver(connection, () => {});

  // Then
  await assert.rejects(pulling, { message: 'no space left on device' });
});

test('rejects when the connection goes before the image has come', async (t) => {
  // Given
  const connection = await dockerThat(t, (_request, response) => {
    response.write('{"status":"Pulling fs layer","id":"a"}\r\n', () => response.destroy());
  });

  // When
  const pulling = new DockerImage('ghcr.io/floqix/floqix', 'latest').downloadOver(connection, () => {});

  // Then
  await assert.rejects(pulling, { code: 'ECONNRESET' });
});
