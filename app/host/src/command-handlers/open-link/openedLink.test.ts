import assert from 'node:assert/strict';
import net from 'node:net';
import { test, type TestContext } from 'node:test';
import { MockClaudeCli } from '../../host-server/claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { HostServer } from '../../host-server/hostServer.ts';
import { RecordingListener } from '../../test-helpers/recordingListener.ts';
import { Protocol } from '../../protocol/protocol.ts';
import { TestSocket } from '../../test-helpers/testSocket.ts';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { OpenedLink } from './openedLink.ts';

const LINK = 'https://example.com/sign-in?redirect_uri=http%3A%2F%2Flocalhost%3A4000%2Fcallback';

// A host server at a socket of its own (at), which runs the process 'signing-in', the mock
// claude, followed by listener. The app opens its links, or doesn't (links). It's stopped, and
// the process with it, when the test t ends.
async function signingIn(t: TestContext, { links }: { links: boolean }) {
  const server = new HostServer({ dataDir: TempFolder.make(), claude: new MockClaudeCli() });
  t.after(() => server.stop(2000));
  const at = TestSocket.newPath();
  await server.listen(at);
  const listener = new RecordingListener();
  server.processes.start('signing-in', ['auth', 'login'], TempFolder.make(), listener, { links });
  return { at, listener };
}

// A mock of the server at a socket of its own, which it resolves with: once requests come in on
// a connection, it does what answer does with it. It's closed when the test t ends.
async function mockServer(t: TestContext, answer: (connection: net.Socket) => void) {
  const at = TestSocket.newPath();
  const server = net.createServer((connection) => connection.once('data', () => answer(connection)));
  await new Promise<void>((resolve) => server.listen(at, resolve));
  t.after(() => server.close());
  return at;
}

test('hands the server a link, which the app gets as an event of the process', async (t) => {
  // Given
  const { at, listener } = await signingIn(t, { links: true });

  // When
  await OpenedLink.handOver(at, 'signing-in', LINK);
  const opened = listener.events.filter(Protocol.isLink).map((event) => event.url);

  // Then
  assert.deepEqual(opened, [LINK]);
});

test('says why the server rejected a link', async (t) => {
  // Given
  const { at } = await signingIn(t, { links: false });

  // When
  const handing = OpenedLink.handOver(at, 'signing-in', LINK);

  // Then
  await assert.rejects(handing, /The app doesn't open the links of signing-in/);
});

test('waits for the answers of a server that’s slow to give them', async (t) => {
  // Given
  const answers = '{"id":1,"result":{}}\n{"id":2,"error":{"message":"No one opens it."}}\n';
  const at = await mockServer(t, (connection) => setTimeout(() => connection.write(answers), 200));

  // When
  const handing = OpenedLink.handOver(at, 'signing-in', LINK);

  // Then
  await assert.rejects(handing, /the server rejected the link: No one opens it\./);
});

test('fails when the server closes the connection before it answers', async (t) => {
  // Given
  const at = await mockServer(t, (connection) => connection.end('{"id":1,"result":{}}\n'));

  // When
  const handing = OpenedLink.handOver(at, 'signing-in', LINK);

  // Then
  await assert.rejects(handing, /the server closed the connection before it answered/);
});
