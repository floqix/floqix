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
import { BusEventStore } from '../busEventStore.ts';
import { MockClaudeCli } from '../claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { MockClaudeInstaller } from '../claude-installer/mock-claude-installer/mockClaudeInstaller.ts';
import { EventBus } from '../event-bus/eventBus.ts';
import { FloqixFolder } from '../floqix-folder/floqixFolder.ts';
import { MockHealthChecks } from '../health-checks/mockHealthChecks.ts';
import type { HostServerUpdate } from '../host-server-update/hostServerUpdate.ts';
import { MockHostServerUpdate } from '../host-server-update/mockHostServerUpdate.ts';
import { HostHealth } from '../hostHealth.ts';
import { MessageDispatcher } from '../messageDispatcher.ts';
import { Pairing } from '../pairing.ts';
import { Processes } from '../processes/processes.ts';
import { Protocol } from '../protocol.ts';
import type { Response } from '../interfaces/Response.ts';
import { Refusal } from '../refusal.ts';
import { RecordingConnection } from './recordingConnection.ts';
import { Server } from './server.ts';
import { Testing } from '../testing.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;

// The ID of the app whose .floqix folders the tests are about.
const APP = 'this-app';

// A server for the test t, which runs the mock claude, and the mock of its installer, at a
// socket of its own (at), as one that runs on kind, the container unless another is given,
// and proves the pairing codes of pairing, if it's given any, at version, if it's given one,
// and checks its host's health, updates itself, and lists the events of a bus, if it's given
// those, with an event bus of its own, unless it's given one. It's closed, and its processes
// ended, when the test ends.
async function startServer(
  t: TestContext,
  pairing?: Pairing,
  kind?: string,
  version?: string,
  health?: HostHealth,
  eventBus = new EventBus(),
  update?: HostServerUpdate,
  busEvents?: BusEventStore,
) {
  const processes = new Processes({ dataDir: Testing.tempFolder(), claude: new MockClaudeCli(), claudeInstaller: new MockClaudeInstaller(), eventBus });
  new MessageDispatcher(processes, eventBus);
  const at = Testing.socketPath();
  const server = await Server.listen(at, processes, () => {}, pairing, kind, version, health, update, busEvents);
  t.after(async () => {
    server.close();
    await processes.shutdown(2000);
  });
  return at;
}

// A connection to the server at at, as the app makes (see RecordingConnection). It's
// closed when the test t ends, unless it was before, as when a test drops it.
async function connectTo(t: TestContext, at: string) {
  const connection = await RecordingConnection.open(at);
  t.after(() => connection.close());
  return connection;
}

// A connection to a server of the test t's own, which has said hello with the server's
// protocol, as the app does first.
async function greeted(t: TestContext) {
  const app = await connectTo(t, await startServer(t));
  await app.request('hello', { protocol: Protocol.VERSION });
  return app;
}

// The same, to a server that runs on kind and checks its host's health.
async function greetedWithHealth(t: TestContext, health: HostHealth, kind = 'container') {
  const app = await connectTo(t, await startServer(t, undefined, kind, undefined, health));
  await app.request('hello', { protocol: Protocol.VERSION });
  return app;
}

// The same, to a server that updates itself.
async function greetedWithUpdate(t: TestContext, update: HostServerUpdate) {
  const app = await connectTo(t, await startServer(t, undefined, undefined, undefined, undefined, undefined, update));
  await app.request('hello', { protocol: Protocol.VERSION });
  return app;
}

// The same, to a server whose event bus has received an event and still has it, which is the
// first in its store.
async function greetedWithEvent(t: TestContext) {
  const folder = Testing.tempFolder();
  const busEvents = new BusEventStore(() => folder);
  t.after(() => {
    busEvents.close();
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10 });
  });
  busEvents.received(new ProcessEventLostEvent('chat'));
  const app = await connectTo(t, await startServer(t, undefined, undefined, undefined, undefined, undefined, undefined, busEvents));
  await app.request('hello', { protocol: Protocol.VERSION });
  return app;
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
  const repo = fs.realpathSync.native(Testing.tempFolder());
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
  await first.request('start', { process: 'chat', args: ['-p'], cwd: Testing.tempFolder() });
  await first.request('write', { process: 'chat', input: 1, data: 'one\n' });
  await first.until((events) => Testing.printed(events).length === 2);
  const seen = first.events.length;
  // Dropped, as when the network goes down.
  first.socket.destroy();

  const second = await connectTo(t, at);
  await second.request('hello', { protocol: Protocol.VERSION });
  await second.request('write', { process: 'chat', input: 2, data: 'two\n' });
  // Sent again, as the app sends what it isn't sure arrived, and written once.
  await second.request('write', { process: 'chat', input: 2, data: 'two\n' });
  await second.request('end', { process: 'chat', input: 3 });
  await Testing.waitFor(async () => processesOf(await second.request('list', {}))?.[0]?.running === false);
  return { first, second, seen };
}

// dropAndComeBack, after which the app attaches to the process again, after the events it
// had seen, which the server answers with attached, and follows it to its end.
async function dropAndCatchUp(t: TestContext, at: string) {
  const { first, second, seen } = await dropAndComeBack(t, at);
  const attached = await second.request('attach', { process: 'chat', after: seen });
  await second.until(Testing.ended);
  return { first, second, seen, attached };
}

// The app starts the process 'quiet', and once it has started, detaches from it, having
// had the events this gives the number of by then, and then writes to the process and
// kills it. Resolves once the process has ended.
async function detachAndGoOn(app: RecordingConnection) {
  await app.request('start', { process: 'quiet', args: [], cwd: Testing.tempFolder() });
  await app.until((events) => Testing.printed(events).length === 1);
  await app.request('detach', { process: 'quiet' });
  const before = app.events.length;
  await app.request('write', { process: 'quiet', input: 1, data: 'unheard\n' });
  await app.request('kill', { process: 'quiet', signal: 'SIGKILL' });
  await Testing.waitFor(async () => processesOf(await app.request('list', {}))?.[0]?.running === false);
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
  await app.request('start', { process: 'signing-in', args: [], cwd: Testing.tempFolder(), links: true });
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
  assert.deepEqual(response, { id: response.id, result: { protocol: Protocol.VERSION, version: '', loadsCopies: true } });
});

test('answers hello with the server’s protocol, after rejecting what came before it', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t));
  await rejectedBeforeHello(app);

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION });

  // Then
  assert.deepEqual(response, { id: response.id, result: { protocol: Protocol.VERSION, version: '', loadsCopies: true } });
});

test('answers hello with the server’s own version', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t, undefined, 'container', '1.6.7'));

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION });

  // Then
  assert.deepEqual(response, { id: response.id, result: { protocol: Protocol.VERSION, version: '1.6.7', loadsCopies: true } });
});

test('says in its answer to hello that it can update itself, when it can', async (t) => {
  // Given
  const app = await connectTo(t, await startServer(t, undefined, 'container', '1.6.7', undefined, undefined, new MockHostServerUpdate('1.7.0')));

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION });

  // Then
  assert.deepEqual(response, { id: response.id, result: { protocol: Protocol.VERSION, version: '1.6.7', loadsCopies: true, updatesItself: true } });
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
  const app = await connectTo(t, await startServer(t, undefined, 'local-machine'));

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
  await app.request('start', { process: 'chat', args: [], cwd: Testing.tempFolder(), plugin: { 'skills/hello/SKILL.md': 'Say hi.' } });
  await app.until((events) => Testing.printed(events).length === 1);

  // Then
  // The mock claude prints how it was started, with its arguments, as its first line.
  const [started] = Testing.printed(app.events) as [{ args: string[] }];
  assert.equal(started.args[0], '--plugin-dir');
});

test('starts claude with the copies in its project’s .floqix folder that the app names', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = Testing.tempFolder();
  const files = [{ path: 'SKILL.md', data: '', executable: false }];
  // One that whoever runs the tests has no personal skill by the name of (see OwnCustomizations).
  const skill = 'made-for-a-test-of-floqix';
  await app.request('copyToFloqixFolder', { folder, app: APP, skills: [{ name: skill, files }], plugins: [], mcpServers: [] });

  // When
  await app.request('start', { process: 'chat', args: ['-p'], cwd: folder, copies: { folder, app: APP, projectId: 1, skills: [skill], plugins: [], mcpServers: [] } });
  await app.until((events) => Testing.printed(events).length === 1);

  // Then
  // claude looks for skills in the .claude/skills of a folder that it's given with --add-dir, here first.
  const [started] = Testing.printed(app.events) as [{ args: string[] }];
  assert.deepEqual([started.args[0], fs.readdirSync(path.join(started.args[1], '.claude', 'skills'))], ['--add-dir', [skill]]);
});

test('rejects copies that aren’t named by strings', async (t) => {
  // Given
  const app = await greeted(t);
  const copies = { folder: Testing.tempFolder(), app: APP, projectId: 1, skills: [7], plugins: [], mcpServers: [] };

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
  const response = await app.request('start', { process: 'chat', args: ['-p'], cwd: Testing.tempFolder() });

  // Then
  assert.deepEqual(response, { id: response.id, result: { seq: 0, input: 0, running: true } });
});

test('installs Claude Code when the app asks, and sends the app what the installer does', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  await app.request('install', { process: 'installing' });
  await app.until(Testing.ended);

  // Then
  const expected = { process: 'installing', seq: app.events.length, type: 'exit', code: 0, signal: null };
  assert.deepEqual(Testing.exitOf(app.events), expected);
});

test('starts a process in the home folder when the app names no folder', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  await app.request('start', { process: 'homely', args: [] });
  await app.until((events) => Testing.printed(events).length === 1);

  // Then
  // The mock claude prints how it was started, with its folder, as its first line.
  const [started] = Testing.printed(app.events) as [{ cwd: string }];
  assert.equal(fs.realpathSync(started.cwd), fs.realpathSync(os.homedir()));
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
  const eventBus = new EventBus();
  const published: string[] = [];
  eventBus.subscribe(MessageReceivedEvent, ({ data }) => void published.push(data));
  const app = await connectTo(t, await startServer(t, undefined, undefined, undefined, undefined, eventBus));
  await app.request('hello', { protocol: Protocol.VERSION });
  await app.request('start', { process: 'chat', args: [], cwd: Testing.tempFolder() });

  // When
  await app.request('write', { process: 'chat', input: 1, data: 'hello\n', message: true });
  await app.request('write', { process: 'chat', input: 2, data: 'exit 0\n' });
  await app.until(Testing.ended);

  // Then
  assert.deepEqual(published, ['hello\n']);
});

test('writes a message to Claude before what the app sends after it', async (t) => {
  // Given
  const app = await greeted(t);
  await app.request('start', { process: 'chat', args: [], cwd: Testing.tempFolder() });

  // When
  // Together, as the app doesn't wait for one's answer before it sends the next.
  void app.request('write', { process: 'chat', input: 1, data: 'hello\n', message: true });
  void app.request('write', { process: 'chat', input: 2, data: 'stop\n' });
  void app.request('end', { process: 'chat', input: 3 });
  await app.until(Testing.ended);
  // After the line that says how it was started.
  const [, ...rest] = Testing.printed(app.events);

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
  const [, ...rest] = Testing.printed([...first.events, ...second.events]);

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
  const response = await app.request('checkFolder', { folder: path.join(Testing.tempFolder(), 'gone') });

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
  const folder = Testing.tempFolder();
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
  const response = await app.request('makeWorktree', { folder: Testing.tempFolder() });

  // Then
  assert.deepEqual(response, { id: response.id, result: {} });
});

test('says why it couldn’t make a worktree', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('makeWorktree', { folder: path.join(Testing.tempFolder(), 'gone') });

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
  const folder = Testing.tempFolder();

  // When
  const response = await app.request('floqixFolder', { folder, app: APP });

  // Then
  const expected = { response: { id: response.id, result: { skills: [], plugins: [], mcpServers: [] } }, made: ['.gitignore', 'CLAUDE.md'] };
  assert.deepEqual({ response, made: fs.readdirSync(path.join(folder, '.floqix')).sort() }, expected);
});

test('writes copies of a skill, a plugin and an MCP server in a project’s .floqix folder', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = Testing.tempFolder();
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
  const folder = Testing.tempFolder();
  const files = [{ path: 'SKILL.md', data: '', executable: false }];
  await app.request('copyToFloqixFolder', { folder, app: APP, skills: [{ name: 'deploy', files }], plugins: [{ name: 'lint@acme', files }], mcpServers: [] });
  await app.request('start', { process: 'chat', args: [], cwd: folder, copies: { folder, app: APP, projectId: 1, skills: [], plugins: ['lint@acme'], mcpServers: [] } });

  // When
  await app.request('removeFromFloqixFolder', { folder, app: APP, ids: ['skills/deploy', 'plugins/lint@acme'] });

  // Then
  assert.deepEqual(await new FloqixFolder(folder, APP).prepare(), { skills: [], plugins: ['lint@acme'], mcpServers: [] });
});

test('says how each copy in a project’s .floqix folder is now', async (t) => {
  // Given
  const app = await greeted(t);
  const folder = Testing.tempFolder();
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
  const folder = Testing.tempFolder();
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
  const response = await app.request('floqixFolder', { folder: path.join(Testing.tempFolder(), 'gone'), app: APP });

  // Then
  assert.ok(rejected(response, /There's no folder at/), JSON.stringify(response));
});

test('says how its host is, as the health checks found', async (t) => {
  // Given
  const app = await greetedWithHealth(t, new HostHealth(new MockHealthChecks()));
  // The first time has the checks start, which the mock's do at once.
  await app.request('health', {});

  // When
  const response = await app.request('health', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: { report: { failed: [], secondsAgo: 0, results: [] } } });
});

test('answers without a report while the health checks have found nothing yet', async (t) => {
  // Given
  const app = await greetedWithHealth(t, new HostHealth(new MockHealthChecks()));

  // When
  const response = await app.request('health', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: {} });
});

test('runs the health checks before it answers when the app has it check now', async (t) => {
  // Given
  const checks = new MockHealthChecks();
  checks.found = [{ check: 'disk', problem: 'low-space', why: 'under 1024 MB is free in /home/claude' }];
  const app = await greetedWithHealth(t, new HostHealth(checks));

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
  const app = await greetedWithHealth(t, new HostHealth(checks));
  void app.request('health', { now: true });

  // When
  const response = await app.request('list', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: { processes: [] } });
});

test('stops the health checks for an app that has gone', async (t) => {
  // Given
  const health = new HostHealth(new MockHealthChecks());
  const leave = t.mock.method(health, 'leave');
  const app = await greetedWithHealth(t, health);
  await app.request('health', {});

  // When
  app.socket.destroy();
  await Testing.waitFor(() => leave.mock.callCount() > 0);

  // Then
  assert.equal(leave.mock.callCount(), 1);
});

test('on the local machine, checks the claude that the app gives', async (t) => {
  // Given
  const checks = new MockHealthChecks();
  const app = await greetedWithHealth(t, new HostHealth(checks), 'local-machine');
  const claude = { program: 'claude', env: { HOME: '/home/me' } };

  // When
  await app.request('health', { now: true, claude });

  // Then
  assert.deepEqual(checks.claudes, [{ claude }]);
});

test('rejects a claude to check that the app gives, except on the local machine', async (t) => {
  // Given
  const app = await greetedWithHealth(t, new HostHealth(new MockHealthChecks()));

  // When
  const response = await app.request('health', { claude: { program: 'claude', env: {} } });

  // Then
  assert.ok(rejected(response, /Only the host server on the local machine runs a claude that the app gives/));
});

test('rejects health on a server that doesn’t check its host’s', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('health', {});

  // Then
  assert.ok(rejected(response, /doesn't check its host's health/), JSON.stringify(response));
});

test('updates itself when the app asks, and answers with the version it has installed', async (t) => {
  // Given
  const app = await greetedWithUpdate(t, new MockHostServerUpdate('1.7.0'));

  // When
  const response = await app.request('update', {});

  // Then
  assert.deepEqual(response, { id: response.id, result: { version: '1.7.0' } });
});

test('restarts once it has answered that it has updated itself', async (t) => {
  // Given
  const update = new MockHostServerUpdate('1.7.0');
  const app = await greetedWithUpdate(t, update);

  // When
  await app.request('update', {});

  // Then
  assert.equal(update.restarts, 1);
});

test('goes on, without restarting, while its update is being installed', async (t) => {
  // Given
  const update = new MockHostServerUpdate('1.7.0');
  const { promise, resolve } = Promise.withResolvers<void>();
  t.after(() => resolve());
  update.finish = promise;
  const app = await greetedWithUpdate(t, update);
  void app.request('update', {});

  // When
  await app.request('list', {});

  // Then
  assert.deepEqual({ installs: update.installs, restarts: update.restarts }, { installs: 1, restarts: 0 });
});

test('says why it couldn’t update itself', async (t) => {
  // Given
  const update = new MockHostServerUpdate('1.7.0');
  update.failure = new Refusal('No space left on device');
  const app = await greetedWithUpdate(t, update);

  // When
  const response = await app.request('update', {});

  // Then
  assert.ok(rejected(response, /^No space left on device$/), JSON.stringify(response));
});

test('goes on as it was when it couldn’t update itself', async (t) => {
  // Given
  const update = new MockHostServerUpdate('1.7.0');
  update.failure = new Refusal('No space left on device');
  const app = await greetedWithUpdate(t, update);

  // When
  await app.request('update', {});

  // Then
  assert.equal(update.restarts, 0);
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

test('rejects busEvents on a server that doesn’t store them', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('busEvents', { limit: 100 });

  // Then
  assert.ok(rejected(response, /doesn't store the events/), JSON.stringify(response));
});

test('won’t listen where a server answers already', async (t) => {
  // Given
  const at = await startServer(t);

  // When
  const listening = Server.listen(at, new Processes({ dataDir: Testing.tempFolder() }));

  // Then
  await assert.rejects(listening, /running at .* already/);
});

test('listens where a server that was killed left its socket file', async (t) => {
  // Given
  if (process.platform === 'win32') return t.skip('a named pipe, which Windows has for a socket, leaves no file');
  const at = Testing.socketPath();
  fs.writeFileSync(at, '');
  const server = await Server.listen(at, new Processes({ dataDir: Testing.tempFolder() }));
  t.after(() => server.close());
  const app = await connectTo(t, at);

  // When
  const response = await app.request('hello', { protocol: Protocol.VERSION });

  // Then
  assert.deepEqual(response, { id: response.id, result: { protocol: Protocol.VERSION, version: '', loadsCopies: true } });
});

// An app's key, a pairing code its command left for it, the app's nonce, and the SSH
// server's key, as pairing.test.ts has them.
const APP_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';
const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';
const NONCE = '00112233445566778899aabbccddeeff';
const HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHostKeyOfTheContainersOwnSshServerForTests';

// A connection to a server of the test t's own that keeps CODE for APP_KEY, as host-server
// authorize leaves it, which has said hello, as the app does first.
async function greetedWithCode(t: TestContext) {
  const data = Testing.tempFolder();
  fs.mkdirSync(path.join(data, 'ssh'));
  fs.writeFileSync(path.join(data, 'ssh', 'host_ed25519_key.pub'), `${HOST_KEY} floqix-host\n`);
  const pairing = new Pairing(data);
  pairing.offer(APP_KEY, CODE);
  const app = await connectTo(t, await startServer(t, pairing));
  await app.request('hello', { protocol: Protocol.VERSION });
  return app;
}

test('proves the pairing code an app’s command left for its key', async (t) => {
  // Given
  const app = await greetedWithCode(t);

  // When
  const response = await app.request('pair', { key: APP_KEY, nonce: NONCE });

  // Then
  assert.deepEqual(response, { id: response.id, result: { proof: Pairing.proofOf(CODE, NONCE, HOST_KEY), user: os.userInfo().username } });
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

test('rejects pair on a server that keeps no pairing codes', async (t) => {
  // Given
  const app = await greeted(t);

  // When
  const response = await app.request('pair', { key: APP_KEY, nonce: NONCE });

  // Then
  assert.ok(rejected(response, /keeps no pairing codes/), JSON.stringify(response));
});

test('answers previewPage with the page in the file, as it holds it now', async (t) => {
  // Given
  const app = await greeted(t);
  const file = path.join(Testing.tempFolder(), 'pricing.html');
  fs.writeFileSync(file, '<h1>Pricing</h1>');

  // When
  const response = await app.request('previewPage', { file });

  // Then
  assert.deepEqual(response, { id: response.id, result: { html: '<h1>Pricing</h1>' } });
});
