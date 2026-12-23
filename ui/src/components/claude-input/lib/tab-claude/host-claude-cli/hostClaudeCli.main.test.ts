// HostClaudeCli, against a real host server in the test's process, joined through
// host-server connect, as docker exec and ssh join one on a host (see TestHostServer),
// whose processes run the stand-in for claude that the host server's own tests run (see
// host/src/fakeClaude.ts): it prints how it was started, then echoes each line it's
// written, and says bye once its input ends.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Testing } from '../../../../../../../host/src/testing.ts';
import type { Host } from '../../../../../lib/bridge.ts';
import { HostConnection } from '../../../../../lib/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../../../../lib/hostProcessNames.main.ts';
import { HostServerConnection } from '../../../../../lib/hostServerConnection.main.ts';
import { JsonLines } from '../../../../../lib/jsonLines.main.ts';
import { TestHostServer } from '../../../../../lib/testHostServer.main.ts';
import type { ClaudeCli } from '../../claudeCli.main.ts';
import { HostClaudeCli } from './hostClaudeCli.main.ts';

const HOST: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
const NAMES = new HostProcessNames('0123abcd');

// What a claude printed, a line of JSON at a time, why it said it couldn't go on, and how
// it ended, as they come.
class ClaudeRecording {
  readonly lines: unknown[] = [];
  readonly errors: string[] = [];
  ended: [code: number | null, signal: NodeJS.Signals | null] | undefined;
  private readonly printed = new JsonLines<unknown>();

  constructor(claude: ClaudeCli) {
    claude.on('stdout', (text) => this.lines.push(...this.printed.read(text)));
    claude.on('error', (error) => this.errors.push(error.message));
    claude.on('close', (code, signal) => {
      this.ended = [code, signal];
    });
  }

  // What it echoed of what it was written, after how it was started.
  echoed() {
    return this.lines.slice(1);
  }
}

// A host server, the app's connection to it, connected, and a claude started there in
// folder, or in the server's own folder, with what it does recorded; all ended once the
// test is done.
async function hostClaude(t: TestContext, folder?: string) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const connection = new HostConnection(HOST, async () => HostServerConnection.open(await server.connectCommand()), NAMES);
  t.after(() => connection.close());
  connection.connect();
  const claude = new HostClaudeCli(connection, NAMES.newName('tab1'), ['-p'], folder ?? server.folder);
  const recording = new ClaudeRecording(claude);
  return { server, claude, recording };
}

// The same, once claude has started.
async function startedHostClaude(t: TestContext) {
  const started = await hostClaude(t);
  await Testing.waitFor(() => started.recording.lines.length > 0);
  return started;
}

test('starts claude on the host, with its arguments, in its folder there', async (t) => {
  // Given
  const { server, recording } = await hostClaude(t);

  // When
  await Testing.waitFor(() => recording.lines.length > 0);

  // Then
  // The stand-in for claude prints how it was started first.
  const [started] = recording.lines as [{ args: string[]; cwd: string }];
  const how = { args: started.args, cwd: fs.realpathSync(started.cwd) };
  assert.deepEqual(how, { args: ['-p'], cwd: fs.realpathSync(server.folder) });
});

test('writes claude what the chat writes', async (t) => {
  // Given
  const { claude, recording } = await startedHostClaude(t);

  // When
  claude.write('hello\n');
  await Testing.waitFor(() => recording.echoed().length > 0);

  // Then
  assert.deepEqual(recording.echoed(), [{ echo: 'hello' }]);
});

test('what the chat writes before the app reaches the host goes once claude has started', async (t) => {
  // Given
  const { claude, recording } = await hostClaude(t);

  // When
  claude.write('first\n');
  claude.write('second\n');
  await Testing.waitFor(() => recording.echoed().length === 2);

  // Then
  assert.deepEqual(recording.echoed(), [{ echo: 'first' }, { echo: 'second' }]);
});

test('ends once its input ends, as claude does, saying how it ended', async (t) => {
  // Given
  const { claude, recording } = await startedHostClaude(t);

  // When
  claude.end();
  await Testing.waitFor(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.ended, [0, null]);
});

test('the host server forgets claude once it has ended', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t);
  claude.end();
  await Testing.waitFor(() => recording.ended !== undefined);

  // When
  await Testing.waitFor(() => server.processes.list().length === 0);

  // Then
  assert.deepEqual(server.processes.list(), []);
});

test("says why when claude can't start, as in a folder that isn't on the host", async (t) => {
  // Given
  const folder = path.join(Testing.tempFolder(), 'gone');

  // When
  const { recording } = await hostClaude(t, folder);
  await Testing.waitFor(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.errors, [`There's no folder at ${folder} in the container.`]);
});

test('takes claude up again after the connection drops, and what was written while it was down goes once', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t);
  claude.write('before\n');
  await Testing.waitFor(() => recording.echoed().length === 1);

  // When
  await server.dropConnections();
  claude.write('while down\n');
  await Testing.waitFor(() => recording.echoed().length === 2);

  // Then
  assert.deepEqual(recording.echoed(), [{ echo: 'before' }, { echo: 'while down' }]);
});

test('what claude does while the connection is down comes once the app connects again', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t);
  await server.dropConnections();

  // When
  server.processes.kill(claude.name);
  await Testing.waitFor(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.ended, [null, 'SIGTERM']);
});

test("ends without starting claude when its input ends before the app has reached the host", async (t) => {
  // Given
  // A host the app never reaches.
  const connection = new HostConnection(HOST, () => new Promise(() => {}), NAMES);
  t.after(() => connection.close());
  connection.connect();
  const claude = new HostClaudeCli(connection, NAMES.newName('tab1'), ['-p'], '/workspace');
  const recording = new ClaudeRecording(claude);

  // When
  claude.end();
  await Testing.waitFor(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.ended, [null, null]);
});
