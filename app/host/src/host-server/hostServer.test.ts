import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { MessageReceivedEvent } from '../bus-events/messageReceivedEvent.ts';
import { ProcessEventLostEvent } from '../bus-events/processEventLostEvent.ts';
import { MockClaudeCli } from './claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { MockClaudeInstaller } from './claude-installer/mock-claude-installer/mockClaudeInstaller.ts';
import { CopyHash } from '../copy-hash/copyHash.ts';
import { FloqixFolder } from '../floqix-folder/floqixFolder.ts';
import { MockHealthChecks } from './health-checks/mockHealthChecks.ts';
import { MockHostServerUpdater } from './host-server-updater/mockHostServerUpdater.ts';
import type { Response } from '../protocol/interfaces/Response.ts';
import { PairingCodes } from '../pairing-codes/pairingCodes.ts';
import { PairingCode } from '../pairing-code/pairingCode.ts';
import { Protocol } from '../protocol/protocol.ts';
import { Refusal } from '../refusal/refusal.ts';
import { TestHostKey } from '../ssh-server/testHostKey.ts';
import { TestSocket } from '../test-helpers/testSocket.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { Wait } from '../test-helpers/wait.ts';
import { HostHealth } from './hostHealth.ts';
import { HostServer } from './hostServer.ts';
import type { HostServerOptions } from './interfaces/HostServerOptions.ts';
import { RecordingConnection } from './recordingConnection.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;

// The ID of the app whose .floqix folders the tests are about.
const APP = 'this-app';

// A skill that whoever runs the tests has no personal one by the name of (see OwnCustomizations), as the
// app sends a copy of it, and the version that it is.
const SKILL = { name: 'made-for-a-test-of-floqix', files: [{ path: 'SKILL.md', data: '', executable: false }] };
const SKILL_VERSION = { name: SKILL.name, hash: CopyHash.ofFiles(SKILL.files) };

// A host server for the test t, which runs the mocks of claude, of its installer and of the health
// checks, with what options has. It's stopped, and its processes with it, when the test ends.
function hostServer(t: TestContext, options: Partial<HostServerOptions> = {}) {
  const mocks = { claude: new MockClaudeCli(), claudeInstaller: new MockClaudeInstaller(), healthChecks: new MockHealthChecks() };
  const server = new HostServer({ dataDir: TempFolder.make(), ...mocks, ...options });
  t.after(() => server.stop(2000));
  return server;
}

// The same, listening at a socket of its own, which this resolves with.
async function startServer(t: TestContext, options?: Partial<HostServerOptions>) {
  const at = TestSocket.newPath();
  await hostServer(t, options).listen(at);
  return at;
}

// A connection to the server at at, as the app makes (see RecordingConnection). It's
// closed when the test t ends, unless it was before, as when a test drops it.
async function connectTo(t: TestContext, at: string) {
  const connection = await RecordingConnection.open(at);
  t.after(() => connection.close());
  return connection;
}

// A connection to server, listening at a socket of its own, which has said hello with the
// server's protocol, as the app does first.
async function greetedBy(t: TestContext, server: HostServer) {
  const at = TestSocket.newPath();
  await server.listen(at);
  const app = await connectTo(t, at);
  await app.request('hello', { protocol: Protocol.VERSION });
  return app;
}

// The same, to a server of the test t's own, with what options has.
function greeted(t: TestContext, options?: Partial<HostServerOptions>) {
  return greetedBy(t, hostServer(t, options));
}

// The same, to a server whose event bus has received an event and still has it, which is the
// first in its store.
function greetedWithEvent(t: TestContext) {
  const server = hostServer(t);
  server.busEvents.received(new ProcessEventLostEvent('chat'));
  return greetedBy(t, server);
}

// The list in an answer to busEvents, or nothing when it has none, or isn't one.
function busEventsOf(response: Response) {
  return response.result && 'list' in response.result ? response.result.list : undefined;
}

// Whether the server rejected a request, answering it (response) with an error whose
// message says why.
function rejected(response: Response, why: RegExp) {
  return response.error !== undefined && why.test(response.error.message);
}

// A git repository with a file in it, for a session to work in, by its path as git says it.
function repository() {
  const repo = fs.realpathSync.native(TempFolder.make());
  execFileSync('git', ['init', '--quiet'], { cwd: repo });
  fs.writeFileSync(path.join(repo, 'notes.txt'), 'notes\n');
  return repo;
}

// The processes in an answer to list, or nothing when it isn't one.
function processesOf(response: Response) {
  const { result } = response;
  return result && 'processes' in result ? result.processes : undefined;
}

// What the server didn't take of what apps asked: the requests it answered with an error,
// and the lists it answered with anything but the processes.
function notTaken(...apps: RecordingConnection[]) {
  return apps.flatMap((app) => app.asked).filter(({ method, response }) => !response.result || (method === 'list' && processesOf(response) === undefined));
}

// Sends what the server rejects before an app has said hello with its protocol (see
// the tests above): a request, and hello with the protocols on either side of the
// server's.
async function rejectedBeforeHello(app: RecordingConnection) {
  await app.request('list', {});
  await app.request('hello', { protocol: Protocol.VERSION + 1 });
  await app.request('hello', { protocol: Protocol.VERSION - 1 });
}

// Sends each request that the server rejects, as the tests above send them.
async function sendWhatItRejects(app: RecordingConnection) {
  await app.raw('not json');
  await app.raw('{"id": 7, "params": {}}', 7);
  await app.raw('{"id": 8, "method": "dance", "params": {}}', 8);
  await app.raw('{"id": 9, "method": "start", "params": {"process": 1}}', 9);
  await app.raw('{"id": 10, "method": "attach", "params": {"process": "x", "after": -1}}', 10);
  await app.raw('{"id": 11, "method": "kill", "params": {"process": "x", "signal": "SIGSTOP"}}', 11);
  await app.request('write', { process: 'nobody', input: 1, data: 'hi\n' });
}

// An app (first) starts the process 'chat' at the server at at, writes to it, and drops,
// as when the network goes down, once the process has answered, having had seen events by
// then. It connects again (second), writes to the process, sending one input twice, and
// ends its input, while the process goes on. Resolves once the process has ended.
async function dropAndComeBack(t: TestContext, at: string) {
  const first = await connectTo(t, at);
  await first.request('hello', { protocol: Protocol.VERSION });
  await first.request('start', { process: 'chat', args: ['-p'], cwd: TempFolder.make() });
  await first.request('write', { process: 'chat', input: 1, data: 'one\n' });
  await first.untilPrinted(2);
  const seen = first.events.length;
  // Dropped, as when the network goes down.
  first.socket.destroy();

  const second = await connectTo(t, at);
  await second.request('hello', { protocol: Protocol.VERSION });
  await second.request('write', { process: 'chat', input: 2, data: 'two\n' });
  // Sent again, as the app sends what it isn't sure arrived, and written once.
  await second.request('write', { process: 'chat', input: 2, data: 'two\n' });
  await second.request('end', { process: 'chat', input: 3 });
  await Wait.until(async () => processesOf(await second.request('list', {}))?.[0]?.running === false);
  return { first, second, seen };
}

// dropAndComeBack, after which the app attaches to the process again, after the events it
// had seen, which the server answers with attached, and follows it to its end.
async function dropAndCatchUp(t: TestContext, at: string) {
  const { first, second, seen } = await dropAndComeBack(t, at);
  const attached = await second.request('attach', { process: 'chat', after: seen });
  await second.untilEnded();
  return { first, second, seen, attached };
}

// The app starts the process 'quiet', and once it has started, detaches from it, having
// had the events this gives the number of by then, and then writes to the process and
// kills it. Resolves once the process has ended.
async function detachAndGoOn(app: RecordingConnection) {
  await app.request('start', { process: 'quiet', args: [], cwd: TempFolder.make() });
  await app.untilPrinted(1);
  await app.request('detach', { process: 'quiet' });
  const before = app.events.length;
  await app.request('write', { process: 'quiet', input: 1, data: 'unheard\n' });
  await app.request('kill', { process: 'quiet', signal: 'SIGKILL' });
  await Wait.until(async () => processesOf(await app.request('list', {}))?.[0]?.running === false);
  return before;
}

// An app that has started the process 'signing-in', whose links it opens. The process has
// opened one, which redirects the browser back to where it waits, beside the server
// (page), and it answers the browser once it's let to (answer).
async function signingIn(t: TestContext) {
  const app = await greeted(t);
  const answered = Promise.withResolvers<void>();
  const waiting = http.createServer((_request, response) => void answered.promise.then(() => response.end('Signed in.')));
  waiting.listen(0, '127.0.0.1');
  await once(waiting, 'listening');
  t.after(() => {
    answered.resolve();
    waiting.close();
  });
  // A server that listens at a port has an address of this kind.
  const page = `http://localhost:${(waiting.address() as AddressInfo).port}/callback`;
  await app.request('start', { process: 'signing-in', args: [], cwd: TempFolder.make(), links: true });
  await app.request('openLink', { process: 'signing-in', url: `https://example.com/sign-in?redirect_uri=${encodeURIComponent(page)}` });
  return { app, page, answer: answered.resolve };
}

test('rejects an app’s requests until it has said hello', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t));

  // When
  const response = await app.request('list', {});

  // Then
  assert.ok(rejected(response, /Say hello first/), JSON.stringify(response));
});

test('rejects an app that speaks a newer protocol, saying to update the container', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t));

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION + 1 });

  // Then
  assert.ok(rejected(response, /update the container\./), JSON.stringify(response));
});

test('rejects an app that speaks an older protocol, saying to update the app', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t));

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION - 1 });

  // Then
  assert.ok(rejected(response, /update the app/), JSON.stringify(response));
});

test('rejects an app that expects an SSH host, in the container', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t));

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION, kind: 'ssh-host' });

  // Then
  assert.ok(rejected(response, /This is Floqix's container, not an SSH host\./), JSON.stringify(response));
});

test('answers an app that expects the container, in the container', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t));

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION, kind: 'container' });

  // Then
  assert.deepEqual(response, { id: response.id, result: { protocol: Protocol.VERSION, version: '', keepsCopies: true, loadsCopies: true } });
});

test('answers hello with the server’s protocol, after rejecting what came before it', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t));
  await rejectedBeforeHello(app);

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION });

  // Then
  assert.deepEqual(response, { id: response.id, result: { protocol: Protocol.VERSION, version: '', keepsCopies: true, loadsCopies: true } });
});

test('answers hello with the server’s own version', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t, { version: '1.6.7' }));

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION });

  // Then
  assert.deepEqual(response, { id: response.id, result: { protocol: Protocol.VERSION, version: '1.6.7', keepsCopies: true, loadsCopies: true } });
});

test('says in its answer to hello that it can update itself, when it can', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t, { version: '1.6.7', updater: new MockHostServerUpdater('1.7.0') }));

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION });

  // Then
  assert.deepEqual(response, { id: response.id, result: { protocol: Protocol.VERSION, version: '1.6.7', keepsCopies: true, loadsCopies: true, updatesItself: true } });
});

test('answers an app only once it has said hello with the server’s protocol', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t));
  await rejectedBeforeHello(app);
  await app.request('hello', { protocol: Protocol.VERSION });

  // When
  const response = await app.request('list', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: { processes: [] } });
});

test('on the local machine, rejects an app that expects the container', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t, { kind: 'local-machine' }));

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION, kind: 'container' });

  // Then
  assert.ok(rejected(response, /This is the local machine/));
});

test('rejects a claude that the app gives, except on the local machine', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('start', { process: 'chat', args: [], claude: { program: 'claude', env: {} } });

  // Then
  assert.ok(rejected(response, /Only the host server on the local machine runs a claude that the app gives/));
});

test('starts claude with the plugin the app gives', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  await app.request('start', { process: 'chat', args: [], cwd: TempFolder.make(), plugin: { 'skills/hello/SKILL.md': 'Say hi.' } });
  await app.untilPrinted(1);

  // Then
  const { args } = MockClaudeCli.readStart(app.printed());
  assert.equal(args[0], '--plugin-dir');
});

test('says which copies it lacks, until the app has written them', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const before = await app.request('missingCopies', { copies: [SKILL_VERSION] });
  await app.request('writeCopy', SKILL);
  const after = await app.request('missingCopies', { copies: [SKILL_VERSION] });

  // Then
  assert.deepEqual([before.result, after.result], [{ missing: [SKILL_VERSION] }, { missing: [] }]);
});

test('starts claude with the skills that the app names, which it has copies of', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = TempFolder.make();
  await app.request('writeCopy', SKILL);

  // When
  await app.request('start', { process: 'chat', args: ['-p'], cwd: folder, customizations: { folder, skills: [SKILL_VERSION], plugins: [], mcpServers: [] } });
  await app.untilPrinted(1);

  // Then
  // claude looks for skills in the .claude/skills of a folder that it's given with --add-dir, here first.
  const { args } = MockClaudeCli.readStart(app.printed());
  assert.deepEqual([args[0], fs.readdirSync(path.join(args[1], '.claude', 'skills'))], ['--add-dir', [SKILL.name]]);
});

test('keeps the copies in the folder it is given for them', async (t) => {
  // Given
  const copiesDir = path.join(TempFolder.make(), 'copies');
  const app = await greeted(t, { copiesDir });

  // When
  await app.request('writeCopy', SKILL);

  // Then
  assert.deepEqual(fs.readdirSync(copiesDir).sort(), ['CLAUDE.md', 'versions']);
});

test('deletes the copies that are no longer used as it starts', async (t) => {
  // Given
  const copiesDir = path.join(TempFolder.make(), 'copies');
  await (await greeted(t, { copiesDir })).request('writeCopy', SKILL);
  const versions = path.join(copiesDir, 'versions');
  const longAgo = new Date(0);
  for (const version of fs.readdirSync(versions)) fs.utimesSync(path.join(versions, version), longAgo, longAgo);

  // When
  await startServer(t, { copiesDir });

  // Then
  assert.deepEqual(fs.readdirSync(versions), []);
});

test('rejects a copy that isn’t named by its hash', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('missingCopies', { copies: [{ name: 'deploy', hash: '../../deploy' }] });

  // Then
  assert.ok(rejected(response, /hash has to be a SHA-256 in hexadecimal/), JSON.stringify(response));
});

test('rejects a copy that would be written outside its folder', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('writeCopy', { name: '../deploy', files: [] });

  // Then
  assert.ok(rejected(response, /A copy can't be called "..\/deploy"/), JSON.stringify(response));
});

test('starts claude with the copies in its project’s .floqix folder that the app names', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = TempFolder.make();
  const files = [{ path: 'SKILL.md', data: '', executable: false }];
  // One that whoever runs the tests has no personal skill by the name of (see OwnCustomizations).
  const skill = 'made-for-a-test-of-floqix';
  await app.request('copyToFloqixFolder', { folder, app: APP, skills: [{ name: skill, files }], plugins: [], mcpServers: [] });

  // When
  await app.request('start', { process: 'chat', args: ['-p'], cwd: folder, copies: { folder, app: APP, projectId: 1, skills: [skill], plugins: [], mcpServers: [] } });
  await app.untilPrinted(1);

  // Then
  // claude looks for skills in the .claude/skills of a folder that it's given with --add-dir, here first.
  const { args } = MockClaudeCli.readStart(app.printed());
  assert.deepEqual([args[0], fs.readdirSync(path.join(args[1], '.claude', 'skills'))], ['--add-dir', [skill]]);
});

test('rejects copies that aren’t named by strings', async (t) => {
  // Given
  const app = await greeted(t);
  const copies = { folder: TempFolder.make(), app: APP, projectId: 1, skills: [7], plugins: [], mcpServers: [] };

  // When
  const response = await app.raw(JSON.stringify({ id: 14, method: 'start', params: { process: 'x', args: [], copies } }), 14);

  // Then
  assert.ok(rejected(response, /skills has to be an array of strings/), JSON.stringify(response));
});

test('rejects a plugin with a file outside its folder', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('start', { process: 'chat', args: [], plugin: { '../escaped': '' } });

  // Then
  assert.ok(rejected(response, /plugin can't have a file at "..\/escaped"/), JSON.stringify(response));
});

test('rejects a plugin whose files aren’t strings', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('{"id": 14, "method": "start", "params": {"process": "x", "args": [], "plugin": {"plugin.json": 7}}}', 14);

  // Then
  assert.ok(rejected(response, /plugin has to be an object of strings/), JSON.stringify(response));
});

test('rejects a request that isn’t JSON', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('not json');

  // Then
  assert.ok(rejected(response, /wasn't JSON/), JSON.stringify(response));
});

test('rejects a request without a method', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('{"id": 7, "params": {}}', 7);

  // Then
  assert.ok(rejected(response, /has an id, a method/), JSON.stringify(response));
});

test('rejects a method it doesn’t have', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('{"id": 8, "method": "dance", "params": {}}', 8);

  // Then
  assert.ok(rejected(response, /no method called dance/), JSON.stringify(response));
});

test('rejects a process’s name that isn’t a string', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('{"id": 9, "method": "start", "params": {"process": 1}}', 9);

  // Then
  assert.ok(rejected(response, /process has to be a string/), JSON.stringify(response));
});

test('rejects attaching after a number below 0', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('{"id": 10, "method": "attach", "params": {"process": "x", "after": -1}}', 10);

  // Then
  assert.ok(rejected(response, /after has to be an integer/), JSON.stringify(response));
});

test('rejects a signal that kill doesn’t send', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('{"id": 11, "method": "kill", "params": {"process": "x", "signal": "SIGSTOP"}}', 11);

  // Then
  assert.ok(rejected(response, /signal has to be one of/), JSON.stringify(response));
});

test('rejects writing to a process it hasn’t got', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('write', { process: 'nobody', input: 1, data: 'hi\n' });

  // Then
  assert.ok(rejected(response, /no process named nobody/), JSON.stringify(response));
});

test('rejects links that aren’t true or false', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('{"id": 12, "method": "start", "params": {"process": "x", "args": [], "cwd": "/", "links": "yes"}}', 12);

  // Then
  assert.ok(rejected(response, /links has to be true or false/), JSON.stringify(response));
});

test('goes on after what it rejects', async (t) => {
  // Given
  const app = await greeted(t);
  await sendWhatItRejects(app);

  // When
  const response = await app.request('list', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: { processes: [] } });
});

test('answers a start with where the new process has got to', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('start', { process: 'chat', args: ['-p'], cwd: TempFolder.make() });

  // Then
  assert.deepEqual(response, { id: response.id, result: { seq: 0, input: 0, running: true } });
});

test('installs Claude Code when the app asks, and sends the app what the installer does', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  await app.request('install', { process: 'installing' });
  await app.untilEnded();

  // Then
  const expected = { process: 'installing', seq: app.events.length, type: 'exit', code: 0, signal: null };
  assert.deepEqual(app.exitEvent(), expected);
});

test('starts a process in the home folder when the app names no folder', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  await app.request('start', { process: 'homely', args: [] });
  await app.untilPrinted(1);

  // Then
  const { cwd } = MockClaudeCli.readStart(app.printed());
  assert.equal(fs.realpathSync(cwd), fs.realpathSync(os.homedir()));
});

test('rejects a folder that isn’t a string', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('{"id": 13, "method": "start", "params": {"process": "x", "args": [], "cwd": 7}}', 13);

  // Then
  assert.ok(rejected(response, /cwd has to be a string/), JSON.stringify(response));
});

test('publishes a message to Claude on the event bus, and nothing else that the app writes', async (t) => {
  // Given
  const server = hostServer(t);
  const published: string[] = [];
  server.eventBus.subscribe(MessageReceivedEvent, ({ data }) => void published.push(data));
  const app = await greetedBy(t, server);
  await app.request('start', { process: 'chat', args: [], cwd: TempFolder.make() });

  // When
  await app.request('write', { process: 'chat', input: 1, data: 'hello\n', message: true });
  await app.request('write', { process: 'chat', input: 2, data: 'exit 0\n' });
  await app.untilEnded();

  // Then
  assert.deepEqual(published, ['hello\n']);
});

test('writes a message to Claude before what the app sends after it', async (t) => {
  // Given
  const app = await greeted(t);
  await app.request('start', { process: 'chat', args: [], cwd: TempFolder.make() });

  // When
  // Together, as the app doesn't wait for one's answer before it sends the next.
  void app.request('write', { process: 'chat', input: 1, data: 'hello\n', message: true });
  void app.request('write', { process: 'chat', input: 2, data: 'stop\n' });
  void app.request('end', { process: 'chat', input: 3 });
  await app.untilEnded();
  // After the line that says how it was started.
  const [, ...rest] = app.printed();

  // Then
  assert.deepEqual(rest, [{ echo: 'hello' }, { echo: 'stop' }, { bye: true }]);
});

test('rejects a write whose message isn’t true or false', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.raw('{"id": 15, "method": "write", "params": {"process": "x", "input": 1, "data": "hi", "message": "hi"}}', 15);

  // Then
  assert.ok(rejected(response, /message has to be true or false/), JSON.stringify(response));
});

test('sends a connection no events of a process it doesn’t follow', async (t) => {
  // Given
  const at = await startServer(t);

  // When
  const { second } = await dropAndComeBack(t, at);

  // Then
  // Events go only to a connection that follows the process.
  assert.equal(second.events.length, 0);
});

test('answers an app that attaches again with where the process has got to', async (t) => {
  // Given
  const at = await startServer(t);

  // When
  const { second, seen, attached } = await dropAndCatchUp(t, at);

  // Then
  const expected = { id: attached.id, result: { seq: seen + second.events.length, input: 3, running: false } };
  assert.deepEqual(attached, expected);
});

test('sends an app that attaches again the events after the last it had', async (t) => {
  // Given
  const at = await startServer(t);

  // When
  const { second, seen } = await dropAndCatchUp(t, at);

  // Then
  assert.equal(second.events[0].seq, seen + 1);
});

test('keeps a process running through a dropped connection', async (t) => {
  // Given
  const at = await startServer(t);

  // When
  const { first, second } = await dropAndCatchUp(t, at);
  // After the line that says how it was started.
  const [, ...rest] = [...first.printed(), ...second.printed()];

  // Then
  assert.deepEqual(rest, [{ echo: 'one' }, { echo: 'two' }, { bye: true }]);
});

test('forgets a process that has ended, when the app asks', async (t) => {
  // Given
  const at = await startServer(t);

  // When
  const { second } = await dropAndCatchUp(t, at);
  await second.request('forget', { process: 'chat' });
  const response = await second.request('list', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: { processes: [] } });
});

test('takes each request of an app whose connection drops, and that comes back', async (t) => {
  // Given
  const at = await startServer(t);

  // When
  const { first, second } = await dropAndCatchUp(t, at);
  await second.request('forget', { process: 'chat' });

  // Then
  assert.deepEqual(notTaken(first, second), []);
});

test('stops sending a connection the events of a process it has detached from', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const before = await detachAndGoOn(app);

  // Then
  assert.equal(app.events.length, before);
});

test('takes each request of an app that detaches from a process, and goes on with it', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  await detachAndGoOn(app);

  // Then
  assert.deepEqual(notTaken(app), []);
});

test('goes back to a process for the browser, and answers with what it answered', async (t) => {
  // Given
  const { app, page, answer } = await signingIn(t);
  answer();

  // When
  const response = await app.request('visit', { process: 'signing-in', url: `${page}?code=one-time` });

  // Then
  assert.deepEqual(response, { id: response.id, result: { status: 200, text: 'Signed in.' } });
});

test('goes on answering while a process it went back to takes its time', async (t) => {
  // Given
  const { app, page, answer } = await signingIn(t);
  const visit = app.request('visit', { process: 'signing-in', url: page });

  // When
  await app.request('list', {});
  answer();
  await visit;
  const inOrder = app.asked.slice(-2).map(({ method }) => method);

  // Then
  assert.deepEqual(inOrder, ['list', 'visit']);
});

test('refuses to go where no link of the process sent the browser', async (t) => {
  // Given
  const { app, page } = await signingIn(t);

  // When
  const response = await app.request('visit', { process: 'signing-in', url: `${page}/other` });

  // Then
  assert.ok(rejected(response, /No link of the process/), JSON.stringify(response));
});

test("says what's at the folder a new project is to work in", async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('checkFolder', { folder: path.join(TempFolder.make(), 'gone') });

  // Then
  assert.deepEqual(response, { id: response.id, result: { found: 'nothing' } });
});

test('rejects a new project’s folder that isn’t an absolute path', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('checkFolder', { folder: 'code/site' });

  // Then
  assert.ok(rejected(response, /folder has to be an absolute path/), JSON.stringify(response));
});

test('answers readTextFile with what the file Claude names holds, from the folder it works in', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = TempFolder.make();
  fs.writeFileSync(path.join(folder, 'notes.txt'), 'Every bed tended.\n');

  // When
  const response = await app.request('readTextFile', { file: 'notes.txt', folder });

  // Then
  assert.deepEqual(response, { id: response.id, result: { text: 'Every bed tended.\n' } });
});

test('rejects reading a file from a folder that isn’t an absolute path', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('readTextFile', { file: 'notes.txt', folder: 'code/site' });

  // Then
  assert.ok(rejected(response, /folder has to be an absolute path/), JSON.stringify(response));
});

test('makes a worktree for a fork of a session in a git repository', { skip: !HAS_GIT }, async (t) => {
  // Given
  const app = await greeted(t);
  const repo = repository();

  // When
  const response = await app.request('makeWorktree', { folder: repo });

  // Then
  const expected = { id: response.id, result: { folder: path.join(repo, '.claude', 'worktrees', 'fork-1'), from: repo } };
  assert.deepEqual(response, expected);
});

test('makes no worktree for a fork of a session whose folder isn’t in a git repository', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('makeWorktree', { folder: TempFolder.make() });

  // Then
  assert.deepEqual(response, { id: response.id, result: {} });
});

test('says why it couldn’t make a worktree', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('makeWorktree', { folder: path.join(TempFolder.make(), 'gone') });

  // Then
  assert.ok(rejected(response, /The session's folder isn't there any more/), JSON.stringify(response));
});

test('removes a fork’s worktree', { skip: !HAS_GIT }, async (t) => {
  // Given
  const app = await greeted(t);
  const repo = repository();
  await app.request('makeWorktree', { folder: repo });
  const fork = path.join(repo, '.claude', 'worktrees', 'fork-1');

  // When
  const response = await app.request('removeWorktree', { folder: fork });

  // Then
  assert.deepEqual({ response, there: fs.existsSync(fork) }, { response: { id: response.id, result: {} }, there: false });
});

test('rejects a session’s folder that isn’t an absolute path', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('makeWorktree', { folder: 'project' });

  // Then
  assert.ok(rejected(response, /folder has to be an absolute path/), JSON.stringify(response));
});

test('makes a project’s .floqix folder, and lists what it has copies of', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = TempFolder.make();

  // When
  const response = await app.request('floqixFolder', { folder, app: APP });

  // Then
  const expected = { response: { id: response.id, result: { skills: [], plugins: [], mcpServers: [] } }, made: ['.gitignore', 'CLAUDE.md'] };
  assert.deepEqual({ response, made: fs.readdirSync(path.join(folder, '.floqix')).sort() }, expected);
});

test('writes copies of a skill, a plugin and an MCP server in a project’s .floqix folder', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = TempFolder.make();
  const files = [{ path: 'SKILL.md', data: Buffer.from('# Deploy').toString('base64'), executable: false }];
  const copies = { skills: [{ name: 'deploy', files }], plugins: [{ name: 'review@acme', files }], mcpServers: [{ name: 'notes', config: { command: 'notes', args: ['--stdio'] } }] };

  // When
  await app.request('copyToFloqixFolder', { folder, app: APP, ...copies });

  // Then
  const written = ['skills/deploy/SKILL.md', 'plugins/review@acme/SKILL.md', '.mcp.json'].map((file) => fs.readFileSync(path.join(folder, '.floqix', file), 'utf8'));
  assert.deepEqual(written, ['# Deploy', '# Deploy', `${JSON.stringify({ mcpServers: { notes: { command: 'notes', args: ['--stdio'] } } }, null, 2)}\n`]);
});

test('deletes copies from a project’s .floqix folder, but for a plugin that claude runs with there', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = TempFolder.make();
  const files = [{ path: 'SKILL.md', data: '', executable: false }];
  await app.request('copyToFloqixFolder', { folder, app: APP, skills: [{ name: 'deploy', files }], plugins: [{ name: 'lint@acme', files }], mcpServers: [] });
  await app.request('start', { process: 'chat', args: [], cwd: folder, copies: { folder, app: APP, projectId: 1, skills: [], plugins: ['lint@acme'], mcpServers: [] } });

  // When
  await app.request('removeFromFloqixFolder', { folder, app: APP, ids: ['skills/deploy', 'plugins/lint@acme'] });

  // Then
  assert.deepEqual(await new FloqixFolder(folder, APP).prepare(), { skills: [], plugins: ['lint@acme'], mcpServers: [] });
});

test('clears a project’s .floqix folder of the app’s copies, once no claude runs that was started with them', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = TempFolder.make();
  const files = [{ path: 'SKILL.md', data: '', executable: false }];
  await app.request('copyToFloqixFolder', { folder, app: APP, skills: [{ name: 'deploy', files }], plugins: [{ name: 'lint@acme', files }], mcpServers: [] });
  await app.request('start', { process: 'chat', args: [], cwd: folder, copies: { folder, app: APP, projectId: 1, skills: [], plugins: ['lint@acme'], mcpServers: [] } });

  // When
  await app.request('clearFloqixFolder', { folder, app: APP });
  const meanwhile = fs.readdirSync(folder);
  await app.request('end', { process: 'chat', input: 1 });
  await app.untilEnded();
  await app.request('clearFloqixFolder', { folder, app: APP });

  // Then
  assert.deepEqual({ meanwhile, after: fs.readdirSync(folder) }, { meanwhile: ['.floqix'], after: [] });
});

test('says how each copy in a project’s .floqix folder is now', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = TempFolder.make();
  const config = { command: 'notes' };
  await app.request('copyToFloqixFolder', { folder, app: APP, skills: [], plugins: [], mcpServers: [{ name: 'notes', config }] });
  fs.writeFileSync(path.join(folder, '.floqix', '.mcp.json'), JSON.stringify({ mcpServers: { notes: { command: 'mine' } } }));

  // When
  const response = await app.request('floqixFolderCopies', { folder, app: APP, ids: ['mcpServers/notes'] });

  // Then
  const found = await new FloqixFolder(folder, APP).copies(['mcpServers/notes']);
  assert.deepEqual({ response, edited: found.copies?.map((copy) => copy.edited) }, { response: { id: response.id, result: found }, edited: [true] });
});

test('keeps the copies of an app that gives no ID, as version 1.11.0 does not', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = TempFolder.make();
  await app.request('copyToFloqixFolder', { folder, skills: [], plugins: [], mcpServers: [{ name: 'notes', config: { command: 'notes' } }] });

  // When
  const [contents, found] = [await app.request('floqixFolder', { folder }), await app.request('floqixFolderCopies', { folder, ids: ['mcpServers/notes'] })];

  // Then
  const { copies } = await new FloqixFolder(folder).copies(['mcpServers/notes']);
  const expected = [{ id: contents.id, result: { skills: [], plugins: [], mcpServers: ['notes'] } }, { id: found.id, result: { copies } }];
  assert.deepEqual([contents, found], expected);
});

test('says why it couldn’t make a project’s .floqix folder', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('floqixFolder', { folder: path.join(TempFolder.make(), 'gone'), app: APP });

  // Then
  assert.ok(rejected(response, /There's no folder at/), JSON.stringify(response));
});

test('says how its host is, as the health checks found', async (t) => {
  // Given
  const app = await greeted(t);
  // The first time has the checks start, which the mock's do at once.
  await app.request('health', {});

  // When
  const response = await app.request('health', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: { report: { failed: [], secondsAgo: 0, results: [] } } });
});

test('answers without a report while the health checks have found nothing yet', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('health', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: {} });
});

test('runs the health checks before it answers when the app has it check now', async (t) => {
  // Given
  const checks = new MockHealthChecks();
  checks.found = [{ check: 'disk', problem: 'low-space', why: 'under 1024 MB is free in /home/claude' }];
  const app = await greeted(t, { healthChecks: checks });

  // When
  const response = await app.request('health', { now: true });

  // Then
  assert.deepEqual(response, { id: response.id, result: { report: { failed: ['disk'], secondsAgo: 0, results: checks.found } } });
});

test('goes on answering while the health checks run', async (t) => {
  // Given
  const checks = new MockHealthChecks();
  const { promise, resolve } = Promise.withResolvers<void>();
  t.after(() => resolve());
  checks.finish = promise;
  const app = await greeted(t, { healthChecks: checks });
  void app.request('health', { now: true });

  // When
  const response = await app.request('list', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: { processes: [] } });
});

test('stops the health checks for an app that has gone', async (t) => {
  // Given
  const leave = t.mock.method(HostHealth.prototype, 'leave');
  const app = await greeted(t);
  await app.request('health', {});

  // When
  app.socket.destroy();
  await Wait.until(() => leave.mock.callCount() > 0);

  // Then
  assert.equal(leave.mock.callCount(), 1);
});

test('on the local machine, checks the claude that the app gives', async (t) => {
  // Given
  const checks = new MockHealthChecks();
  const app = await greeted(t, { healthChecks: checks, kind: 'local-machine' });
  const claude = { program: 'claude', env: { HOME: '/home/me' } };

  // When
  await app.request('health', { now: true, claude });

  // Then
  assert.deepEqual(checks.claudes, [{ claude }]);
});

test('rejects a claude to check that the app gives, except on the local machine', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('health', { claude: { program: 'claude', env: {} } });

  // Then
  assert.ok(rejected(response, /Only the host server on the local machine runs a claude that the app gives/));
});

test('updates itself when the app asks, and answers with the version it has installed', async (t) => {
  // Given
  const app = await greeted(t, { updater: new MockHostServerUpdater('1.7.0') });

  // When
  const response = await app.request('update', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: { version: '1.7.0' } });
});

test('restarts once it has answered that it has updated itself', async (t) => {
  // Given
  const updater = new MockHostServerUpdater('1.7.0');
  const app = await greeted(t, { updater });

  // When
  await app.request('update', {});

  // Then
  assert.equal(updater.restarts, 1);
});

test('goes on, without restarting, while its update is being installed', async (t) => {
  // Given
  const updater = new MockHostServerUpdater('1.7.0');
  const { promise, resolve } = Promise.withResolvers<void>();
  t.after(() => resolve());
  updater.finish = promise;
  const app = await greeted(t, { updater });
  void app.request('update', {});

  // When
  await app.request('list', {});

  // Then
  assert.deepEqual({ installs: updater.installs, restarts: updater.restarts }, { installs: 1, restarts: 0 });
});

test('says why it couldn’t update itself', async (t) => {
  // Given
  const updater = new MockHostServerUpdater('1.7.0');
  updater.failure = new Refusal('No space left on device');
  const app = await greeted(t, { updater });

  // When
  const response = await app.request('update', {});

  // Then
  assert.ok(rejected(response, /^No space left on device$/), JSON.stringify(response));
});

test('goes on as it was when it couldn’t update itself', async (t) => {
  // Given
  const updater = new MockHostServerUpdater('1.7.0');
  updater.failure = new Refusal('No space left on device');
  const app = await greeted(t, { updater });

  // When
  await app.request('update', {});

  // Then
  assert.equal(updater.restarts, 0);
});

test('rejects update on a server that doesn’t update itself', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('update', {});

  // Then
  assert.ok(rejected(response, /doesn't update itself/), JSON.stringify(response));
});

test('lists the events that its event bus has received', async (t) => {
  // Given
  const app = await greetedWithEvent(t);

  // When
  const list = busEventsOf(await app.request('busEvents', { limit: 100 }));

  // Then
  const event = { id: 1, type: 'ProcessEventLostEvent', metadata: { process: 'chat' }, receivedAt: list?.events[0]?.receivedAt, onBus: true };
  assert.deepEqual(list, { events: [event], count: 1, onBus: 1, revision: list?.revision });
});

test('answers without a list of events when the app has it already', async (t) => {
  // Given
  const app = await greetedWithEvent(t);
  const seen = busEventsOf(await app.request('busEvents', { limit: 100 }))?.revision;

  // When
  const response = await app.request('busEvents', { limit: 100, seen });

  // Then
  assert.deepEqual(response, { id: response.id, result: {} });
});

test('rejects a list of no events', async (t) => {
  // Given
  const app = await greetedWithEvent(t);

  // When
  const response = await app.request('busEvents', { limit: 0 });

  // Then
  assert.ok(rejected(response, /limit has to be an integer, 1 or more/), JSON.stringify(response));
});

// An app's key, a pairing code its command left for it, and the app's nonce, as
// pairingCodes.test.ts has them.
const APP_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';
const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';
const NONCE = '00112233445566778899aabbccddeeff';

// A connection to a server of the test t's own that keeps CODE for APP_KEY, as host-server
// authorize leaves it, which has said hello, as the app does first.
function greetedWithCode(t: TestContext) {
  const dataDir = TempFolder.make();
  TestHostKey.writeTo(dataDir);
  new PairingCodes(dataDir).offer(APP_KEY, CODE);
  return greeted(t, { dataDir });
}

test('proves the pairing code an app’s command left for its key', async (t) => {
  // Given
  const app = await greetedWithCode(t);

  // When
  const response = await app.request('pair', { key: APP_KEY, nonce: NONCE });

  // Then
  assert.deepEqual(response, { id: response.id, result: { proof: PairingCode.proofOf(CODE, NONCE, TestHostKey.TEXT), user: os.userInfo().username } });
});

test('proves a pairing code once', async (t) => {
  // Given
  const app = await greetedWithCode(t);
  await app.request('pair', { key: APP_KEY, nonce: NONCE });

  // When
  const again = await app.request('pair', { key: APP_KEY, nonce: NONCE });

  // Then
  assert.ok(rejected(again, /No pairing code is kept for this key/), JSON.stringify(again));
});

test('answers previewPage with the page in the file, as it holds it now', async (t) => {
  // Given
  const app = await greeted(t);
  const file = path.join(TempFolder.make(), 'pricing.html');
  fs.writeFileSync(file, '<h1>Pricing</h1>');

  // When
  const response = await app.request('previewPage', { file });

  // Then
  assert.deepEqual(response, { id: response.id, result: { html: '<h1>Pricing</h1>' } });
});
