// HostClaudeCli, against a real host server in the test's process (see TestHostServer), whose
// processes run the mock claude that the host server's own tests run (see MockClaudeProgram):
// it prints how it was started, then echoes each line it's written, and says bye once its input
// ends.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { MessageReceivedEvent } from '../../../../../../host/src/bus-events/messageReceivedEvent.ts';
import { CopyHash } from '../../../../../../host/src/copy-hash/copyHash.ts';
import { MockClaudeCli } from '../../../../../../host/src/host-server/claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { CopiesFolder } from '../../../../../../host/src/host-server/copies-folder/copiesFolder.ts';
import type { CustomizationsToLoad } from '../../../../../../host/src/protocol/interfaces/CustomizationsToLoad.ts';
import { Wait } from '../../../../../../host/src/test-helpers/wait.ts';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import type { Host } from '../../../bridge.ts';
import type { ClaudeCli } from '../../../claude-cli/claudeCli.main.ts';
import { HostConnection } from '../host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../hostProcessNames.main.ts';
import { HostServerConnection } from '../../../hostServerConnection.main.ts';
import { JsonLines } from '../../../jsonLines.main.ts';
import { TestHostServer } from '../../../test-host-server/testHostServer.main.ts';
import { HostClaudeCli } from './hostClaudeCli.main.ts';
import type { FileTexts } from '../../../../../../host/src/protocol/interfaces/FileTexts.ts';

const HOST: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
const NAMES = new HostProcessNames('0123abcd');

// What a claude printed, a line of JSON at a time, the pages it opened in a browser, why
// it said it couldn't go on, and how it ended, as they come.
class ClaudeRecording {
  readonly lines: unknown[] = [];
  readonly links: string[] = [];
  readonly errors: string[] = [];
  // How many lines had come when it had caught up with the app that ran before.
  caughtUpAt?: number;
  // Its exit code and the signal that ended it, once it has ended.
  ended?: unknown[];
  private readonly printed = new JsonLines<unknown>();

  constructor(claude: ClaudeCli) {
    claude.on('stdout', (text) => this.lines.push(...this.printed.read(text)));
    claude.on('link', (url) => this.links.push(url));
    claude.on('error', (error) => this.errors.push(error.message));
    claude.on('caughtUp', () => {
      this.caughtUpAt = this.lines.length;
    });
    claude.on('close', (...end) => {
      this.ended = end;
    });
  }

  // What it echoed of what it was written, after how it was started.
  echoed() {
    return this.lines.slice(1);
  }
}

// A host server, the app's connection to it, connected, and a claude started there in
// folder, or in the server's own folder, or in no folder it's given (homely), and with
// links, for the app to open its pages, or with the files of a plugin (plugin), or with yours
// (customizations), with what it does recorded; all ended once the test is done.
async function hostClaude(
  t: TestContext,
  { folder, homely = false, links, plugin, customizations }: { folder?: string; homely?: boolean; links?: boolean; plugin?: FileTexts; customizations?: () => Promise<CustomizationsToLoad> } = {},
) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const connection = new HostConnection(HOST, async () => HostServerConnection.open(await server.connectCommand(), 'container'), NAMES);
  t.after(() => connection.close());
  connection.connect();
  const claude = new HostClaudeCli(connection, NAMES.newName('tab1'), ['-p'], homely ? undefined : (folder ?? server.folder), { links, plugin, customizations });
  const recording = new ClaudeRecording(claude);
  return { server, claude, recording };
}

// The same, once claude has started.
async function startedHostClaude(t: TestContext, options: { links?: boolean } = {}) {
  const started = await hostClaude(t, options);
  await Wait.until(() => started.recording.lines.length > 0);
  return started;
}

// A skill of yours, which whoever runs the tests has no personal skill by the name of, as claude would
// have that one rather than the copy of yours.
const SKILL = 'made-for-a-test-of-floqix';

// Has the host of a host server (server) have a copy of SKILL, and gives what a claude there is to load.
async function copySkill(server: TestHostServer): Promise<CustomizationsToLoad> {
  const files = [{ path: 'SKILL.md', data: Buffer.from('Deploy it.').toString('base64'), executable: false }];
  await new CopiesFolder(path.join(server.folder, 'data', 'copies')).write({ name: SKILL, files });
  return { folder: server.folder, skills: [{ name: SKILL, hash: CopyHash.ofFiles(files) }], plugins: [], mcpServers: [] };
}

// The messages to Claude that come to the event bus of the host server (server), from now on.
function messagesOn(server: TestHostServer) {
  const messages: string[] = [];
  server.eventBus.subscribe(MessageReceivedEvent, ({ data }) => void messages.push(data));
  return messages;
}

// A page that waits for a browser at localhost, as claude's sign-in does on the host, which
// answers it with text, and its address.
async function waitingPage(t: TestContext, text: string) {
  const page = http.createServer((_request, response) => response.writeHead(200, { 'content-type': 'text/plain' }).end(text));
  page.listen(0, '127.0.0.1');
  t.after(() => page.close());
  await once(page, 'listening');
  return `http://127.0.0.1:${(page.address() as AddressInfo).port}/callback`;
}

test('starts claude on the host, with its arguments, in its folder there', async (t) => {
  // Given
  const { server, recording } = await hostClaude(t);

  // When
  await Wait.until(() => recording.lines.length > 0);

  // Then
  const started = MockClaudeCli.readStart(recording.lines);
  const how = { args: started.args, cwd: fs.realpathSync(started.cwd) };
  assert.deepEqual(how, { args: ['-p'], cwd: fs.realpathSync(server.folder) });
});

test('starts claude with the app’s plugin, whose files the host server keeps', async (t) => {
  // Given
  const plugin = { 'skills/hello/SKILL.md': 'Say hi.' };
  const { recording } = await hostClaude(t, { plugin });

  // When
  await Wait.until(() => recording.lines.length > 0);

  // Then
  const { args } = MockClaudeCli.readStart(recording.lines);
  const [folder] = args.slice(args.indexOf('--plugin-dir') + 1);
  assert.equal(fs.readFileSync(path.join(folder, 'skills', 'hello', 'SKILL.md'), 'utf8'), 'Say hi.');
});

test('starts claude with the skills of yours that it is to load, once the host has copies of them', async (t) => {
  // Given
  const copied = Promise.withResolvers<CustomizationsToLoad>();
  const { server, recording } = await hostClaude(t, { customizations: () => copied.promise });

  // When
  copied.resolve(await copySkill(server));
  await Wait.until(() => recording.lines.length > 0);

  // Then
  // claude looks for skills in the .claude/skills of a folder that it's given with --add-dir, here first.
  const { args } = MockClaudeCli.readStart(recording.lines);
  assert.deepEqual([args[0], fs.readdirSync(path.join(args[1], '.claude', 'skills'))], ['--add-dir', [SKILL]]);
});

test('a claude that is stopped before the host has the copies it is to load never starts', async (t) => {
  // Given
  const copied = Promise.withResolvers<CustomizationsToLoad>();
  const asked = Promise.withResolvers<void>();
  const customizations = () => {
    asked.resolve();
    return copied.promise;
  };
  const { server, claude, recording } = await hostClaude(t, { customizations });
  await asked.promise;

  // When
  claude.stop();
  copied.resolve(await copySkill(server));
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.deepEqual({ ended: recording.ended, processes: server.processes.list() }, { ended: [null, null], processes: [] });
});

test('a connection that drops before the host has the copies has the next one start claude, once', async (t) => {
  // Given
  const copied = Promise.withResolvers<CustomizationsToLoad>();
  const customizations = t.mock.fn(() => copied.promise);
  const { server, recording } = await hostClaude(t, { customizations });
  await Wait.until(() => customizations.mock.callCount() === 1);

  // When
  await server.dropConnections();
  await Wait.until(() => customizations.mock.callCount() === 2);
  copied.resolve(await copySkill(server));
  await Wait.until(() => recording.lines.length > 0);

  // Then
  assert.deepEqual({ errors: recording.errors, processes: server.processes.list().length }, { errors: [], processes: 1 });
});

test('starts claude in the home folder there when it’s given no folder', async (t) => {
  // Given
  const { recording } = await hostClaude(t, { homely: true });

  // When
  await Wait.until(() => recording.lines.length > 0);

  // Then
  const { cwd } = MockClaudeCli.readStart(recording.lines);
  assert.equal(fs.realpathSync(cwd), fs.realpathSync(os.homedir()));
});

test('writes claude what the chat writes', async (t) => {
  // Given
  const { claude, recording } = await startedHostClaude(t);

  // When
  claude.write('hello\n');
  await Wait.until(() => recording.echoed().length > 0);

  // Then
  assert.deepEqual(recording.echoed(), [{ echo: 'hello' }]);
});

test('what the chat writes before the app reaches the host goes once claude has started', async (t) => {
  // Given
  const { claude, recording } = await hostClaude(t);

  // When
  claude.write('first\n');
  claude.write('second\n');
  await Wait.until(() => recording.echoed().length === 2);

  // Then
  assert.deepEqual(recording.echoed(), [{ echo: 'first' }, { echo: 'second' }]);
});

test('sends a message to Claude through the host server’s event bus, and nothing else the chat writes', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t);
  const messages = messagesOn(server);

  // When
  claude.write('settings\n');
  claude.sendMessage('hello\n');
  claude.write('stop\n');
  await Wait.until(() => recording.echoed().length === 3);

  // Then
  assert.deepEqual(messages, ['hello\n']);
});

test('claude gets a message in order with the rest of what the chat writes', async (t) => {
  // Given
  const { claude, recording } = await startedHostClaude(t);

  // When
  claude.write('settings\n');
  claude.sendMessage('hello\n');
  claude.write('stop\n');
  await Wait.until(() => recording.echoed().length === 3);

  // Then
  assert.deepEqual(recording.echoed(), [{ echo: 'settings' }, { echo: 'hello' }, { echo: 'stop' }]);
});

test('ends once its input ends, as claude does, saying how it ended', async (t) => {
  // Given
  const { claude, recording } = await startedHostClaude(t);

  // When
  claude.end();
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.ended, [0, null]);
});

test('the host server forgets claude once it has ended', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t);
  claude.end();
  await Wait.until(() => recording.ended !== undefined);

  // When
  await Wait.until(() => server.processes.list().length === 0);

  // Then
  assert.deepEqual(server.processes.list(), []);
});

test("says why when claude can't start, as in a folder that isn't on the host", async (t) => {
  // Given
  const folder = path.join(TempFolder.make(), 'gone');

  // When
  const { recording } = await hostClaude(t, { folder });
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.errors, [`There's no folder at ${folder}.`]);
});

test('takes claude up again after the connection drops, and what was written while it was down goes once', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t);
  claude.write('before\n');
  await Wait.until(() => recording.echoed().length === 1);

  // When
  await server.dropConnections();
  claude.write('while down\n');
  await Wait.until(() => recording.echoed().length === 2);

  // Then
  assert.deepEqual(recording.echoed(), [{ echo: 'before' }, { echo: 'while down' }]);
});

test('a message sent while the connection is down goes through the event bus once', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t);
  const messages = messagesOn(server);

  // When
  await server.dropConnections();
  claude.sendMessage('while down\n');
  await Wait.until(() => recording.echoed().length > 0);

  // Then
  assert.deepEqual({ messages, echoed: recording.echoed() }, { messages: ['while down\n'], echoed: [{ echo: 'while down' }] });
});

test('what claude does while the connection is down comes once the app connects again', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t);
  await server.dropConnections();

  // When
  server.processes.kill(claude.name);
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.ended, [null, 'SIGTERM']);
});

test('stops when told to, whatever it is doing', async (t) => {
  // Given
  const { claude, recording } = await startedHostClaude(t);

  // When
  claude.stop();
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.ended, [null, 'SIGTERM']);
});

test('stops once the app connects again, when told to while the connection was down', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t);
  await server.dropConnections();

  // When
  claude.stop();
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.ended, [null, 'SIGTERM']);
});

test("says that the app's container stopped, rather than how claude ended, when it ended with that", async (t) => {
  // Given
  const { server, recording } = await startedHostClaude(t);

  // When
  await server.processes.shutdown(1000);
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.errors, ["claude exited as the app's container on build-box stopped."]);
});

test('hands on each page claude opens in a browser, when started for them', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t, { links: true });

  // When
  server.processes.openLink(claude.name, 'https://example.com/sign-in');
  await Wait.until(() => recording.links.length > 0);

  // Then
  assert.deepEqual(recording.links, ['https://example.com/sign-in']);
});

test('goes back to claude on the host for the browser, and hands on what it answers', async (t) => {
  // Given
  const { server, claude, recording } = await startedHostClaude(t, { links: true });
  const back = await waitingPage(t, 'You can close this window.');
  server.processes.openLink(claude.name, `https://example.com/sign-in?redirect_uri=${encodeURIComponent(back)}`);
  await Wait.until(() => recording.links.length > 0);

  // When
  const answer = await claude.visit(`${back}?code=one-time`);

  // Then
  assert.deepEqual(answer, { status: 200, type: 'text/plain', text: 'You can close this window.' });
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
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.ended, [null, null]);
});

// A claude that the app left running as it quit, once it had echoed before, and what the
// app kept of it; with the connection of the app that opens next, which hasn't connected.
async function leftClaude(t: TestContext) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const open = async () => HostServerConnection.open(await server.connectCommand(), 'container');
  const earlier = new HostConnection(HOST, open, NAMES);
  earlier.connect();
  const claude = new HostClaudeCli(earlier, NAMES.newName('tab1'), ['-p'], server.folder);
  const recording = new ClaudeRecording(claude);
  claude.write('before\n');
  await Wait.until(() => recording.echoed().length === 1);
  const left = claude.progress();
  claude.setOutlivesApp(true);
  claude.leave();
  await earlier.quit();
  const connection = new HostConnection(HOST, open, NAMES);
  t.after(() => connection.close());
  return { server, connection, left };
}

test('takes up a claude the app left running: all it printed comes again, then what it does from there', async (t) => {
  // Given
  const { server, connection, left } = await leftClaude(t);
  server.processes.write(left.process, 2, 'while closed\n');

  // When
  const claude = HostClaudeCli.takeUp(connection, left);
  const recording = new ClaudeRecording(claude);
  claude.write('after\n');
  connection.connect();
  await Wait.until(() => recording.echoed().length === 3);

  // Then
  // How it was started, and before, had come when the app quit.
  const expected = { echoed: [{ echo: 'before' }, { echo: 'while closed' }, { echo: 'after' }], caughtUpAt: 2 };
  assert.deepEqual({ echoed: recording.echoed(), caughtUpAt: recording.caughtUpAt }, expected);
});

test('sends a message through the event bus to a claude the app left running, before it knows how far the host has got', async (t) => {
  // Given
  const { server, connection, left } = await leftClaude(t);
  const messages = messagesOn(server);
  const claude = HostClaudeCli.takeUp(connection, left);
  const recording = new ClaudeRecording(claude);

  // When
  claude.sendMessage('after\n');
  connection.connect();
  await Wait.until(() => recording.echoed().length === 2);

  // Then
  assert.deepEqual(messages, ['after\n']);
});

test('sends what the host had not confirmed as the app quit, once', async (t) => {
  // Given
  const { connection, left } = await leftClaude(t);
  const unconfirmed = [{ input: 1, data: 'before\n' }, { input: 2, data: 'unsent\n' }];

  // When
  const recording = new ClaudeRecording(HostClaudeCli.takeUp(connection, { ...left, inputs: 2, unconfirmed }));
  connection.connect();
  await Wait.until(() => recording.echoed().length === 2);

  // Then
  assert.deepEqual(recording.echoed(), [{ echo: 'before' }, { echo: 'unsent' }]);
});

test('says how a claude the app left running ended while the app was closed', async (t) => {
  // Given
  const { server, connection, left } = await leftClaude(t);
  server.processes.kill(left.process);

  // When
  const recording = new ClaudeRecording(HostClaudeCli.takeUp(connection, left));
  connection.connect();
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.deepEqual(recording.ended, [null, 'SIGTERM']);
});

test('a claude the app left running that the host no longer has fails, rather than start again', async (t) => {
  // Given
  const { connection, left } = await leftClaude(t);

  // When
  const recording = new ClaudeRecording(HostClaudeCli.takeUp(connection, { ...left, process: NAMES.newName('tab1') }));
  connection.connect();
  await Wait.until(() => recording.ended !== undefined);

  // Then
  assert.match(recording.errors.join(), /^claude is no longer on build-box/);
});
