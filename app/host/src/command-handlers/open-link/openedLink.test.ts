import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { MockClaudeCli } from '../../claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { OpenedLink } from './openedLink.ts';
import { Processes } from '../../processes/processes.ts';
import { RecordingListener } from '../../processes/recordingListener.ts';
import { Protocol } from '../../protocol.ts';
import { Server } from '../../server/server.ts';
import { Testing } from '../../testing.ts';

const LINK = 'https://example.com/sign-in?redirect_uri=http%3A%2F%2Flocalhost%3A4000%2Fcallback';

// A server at a socket of its own (at), which runs the process 'signing-in', the mock
// claude, followed by listener. The app opens its links, or doesn't (links). Both are ended
// when the test t ends.
async function signingIn(t: TestContext, { links }: { links: boolean }) {
  const processes = new Processes({ dataDir: Testing.tempFolder(), claude: new MockClaudeCli() });
  const at = Testing.socketPath();
  const server = await Server.listen(at, processes);
  t.after(async () => {
    server.close();
    await processes.shutdown(2000);
  });
  const listener = new RecordingListener();
  processes.start('signing-in', ['auth', 'login'], Testing.tempFolder(), listener, { links });
  return { at, listener };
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
