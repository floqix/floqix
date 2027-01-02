import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { HostServerCommand } from './test-helpers/hostServerCommand.ts';
import type { Environment } from './protocol/interfaces/Environment.ts';
import type { Requests } from './protocol/interfaces/Requests.ts';
import { Protocol } from './protocol/protocol.ts';
import { TestSocket } from './test-helpers/testSocket.ts';
import { TempFolder } from './test-helpers/tempFolder.ts';
import { Wait } from './test-helpers/wait.ts';

// What the app asks the server here: hello, with the server's protocol, and then the list
// of its processes.
const REQUESTS = [
  { id: 1, method: 'hello', params: { protocol: Protocol.VERSION } },
  { id: 2, method: 'list', params: {} },
];

// What claude prints as its session starts to run, and the request for the events that its
// changes of state then are on the event bus.
const RUNNING = JSON.stringify({ type: 'system', subtype: 'session_state_changed', state: 'running', session_id: 'b8c14d7e' });
const BUS_EVENTS = { id: 3, method: 'busEvents', params: { limit: 100 } };

// Has the server start the mock claude (see ClaudeCliProvider), which answers each line that's
// written to it.
const MOCK_CLAUDE = { HOST_SERVER_MOCK_CLAUDE: '1' };

// How long a test waits for what host-server stdio answers first, in ms. That takes its start too,
// which can be slow on a busy machine, as it doesn't say when it has started.
const START_MS = 30_000;

// The states of the session in the answer to BUS_EVENTS among answers, a line each, the last
// first.
function statesIn(answers: string) {
  const answer = answers.split('\n').find((line) => line.startsWith('{"id":3,'));
  // The server's own answer (see Requests).
  const { result } = JSON.parse(answer ?? '{}') as { result: Requests['busEvents']['result'] };
  return result.list?.events.map(({ metadata }) => metadata.state);
}

// The requests that start a claude as the process named process, with what else params has, and
// write lines to it.
function claudeGiven(process: string, lines: string[], params: object = {}) {
  const start = { id: 2, method: 'start', params: { process, args: [], ...params } };
  return [start, ...lines.map((line, index) => ({ id: 10 + index, method: 'write', params: { process, input: index + 1, data: `${line}\n` } }))];
}

// A socket and a folder for a server of the test's own (where), which no server is at yet.
function place() {
  return { socket: TestSocket.newPath(), data: TempFolder.make() };
}

// Runs host-server, to serve at where, with whatever else its environment is to have
// (more), and resolves with it once it says it's listening. It's ended when the test t
// ends.
async function serving(t: TestContext, where: { socket: string; data: string }, more: Environment = {}) {
  const server = new HostServerCommand([], where, more);
  t.after(() => server.child.kill());
  await new Promise<void>((resolve, reject) => {
    server.child.stderr.on('data', () => {
      if (server.errors().includes('listening at')) resolve();
    });
    server.child.on('close', () => reject(new Error(`The server stopped: ${server.errors()}`)));
  });
  return server;
}

// Runs host-server connect at where, as the app does: it sends requests, lets go, ending its
// input, once what the server has answered has last in it, and resolves with the command once it
// has ended. Letting go any sooner could lose the answers on Windows (see "Working on the
// server" in CLAUDE.md, beside src/).
async function connect(where: { socket: string; data: string }, requests: object[] = REQUESTS, last = '"id":2') {
  const app = new HostServerCommand(['connect'], where);
  for (const request of requests) app.child.stdin.write(`${JSON.stringify(request)}\n`);
  await Wait.until(() => app.output().includes(last));
  app.child.stdin.end();
  await app.ended();
  return app;
}

// Sends requests to the server at where, straight to its socket, and resolves with what it has
// answered once that has last in it.
async function answersTo(where: { socket: string }, requests: object[], last: string) {
  const app = net.connect(where.socket);
  let answers = '';
  app.setEncoding('utf8').on('data', (chunk: string) => (answers += chunk));
  for (const request of requests) app.write(`${JSON.stringify(request)}\n`);
  await Wait.until(() => answers.includes(last)).finally(() => app.destroy());
  return answers;
}

// The files that a program has loaded, each as its URL, from the coverage that Node wrote to folder
// as the program ended, which NODE_V8_COVERAGE has it do.
function filesLoaded(folder: string) {
  const [coverage] = fs.readdirSync(folder);
  // As V8 writes it.
  const { result } = JSON.parse(fs.readFileSync(path.join(folder, coverage), 'utf8')) as { result: { url: string }[] };
  return result.map(({ url }) => url);
}

test('host-server connect joins the app to the server, which answers it', async (t) => {
  // Given
  const where = place();
  await serving(t, where);

  // When
  const app = await connect(where);
  const answers = app.output().trim().split('\n').map((line) => JSON.parse(line));

  // Then
  const expected = [
    { id: 1, result: { protocol: Protocol.VERSION, version: '', keepsCopies: true, loadsCopies: true, updatesItself: true } },
    { id: 2, result: { processes: [] } },
  ];
  assert.deepEqual(answers, expected);
});

test('host-server connect ends, with code 0, once the app lets go', async (t) => {
  // Given
  const where = place();
  await serving(t, where);

  // When
  const app = await connect(where);

  // Then
  assert.equal(app.child.exitCode, 0);
});

test('host-server won’t serve where a server runs already', async (t) => {
  // Given
  const where = place();
  await serving(t, where);
  // An app that came and went, after which the server goes on serving.
  await connect(where);

  // When
  const code = await new HostServerCommand([], where).ended();

  // Then
  assert.equal(code, 1);
});

test('host-server says so when a server runs already where it would serve', async (t) => {
  // Given
  const where = place();
  await serving(t, where);
  // An app that came and went, after which the server goes on serving.
  await connect(where);

  // When
  const another = new HostServerCommand([], where);
  await another.ended();

  // Then
  assert.match(another.errors(), /running at .* already/);
});

test('host-server connect ends with code 1 when there’s no server to reach', async () => {
  // Given
  const where = place();

  // When
  const app = new HostServerCommand(['connect'], where);
  app.child.stdin.end();
  const code = await app.ended();

  // Then
  assert.equal(code, 1);
});

test('host-server connect says so when there’s no server to reach', async () => {
  // Given
  const where = place();

  // When
  const app = new HostServerCommand(['connect'], where);
  app.child.stdin.end();
  await app.ended();

  // Then
  assert.match(app.errors(), /can't reach the server/);
});

test('host-server connect starts without loading the host server, which it has no use for', async () => {
  // Given
  const coverage = TempFolder.make();

  // When
  await new HostServerCommand(['connect'], place(), { NODE_V8_COVERAGE: coverage }).ended();

  // Then
  const files = filesLoaded(coverage);
  const loaded = { connect: files.some((url) => url.endsWith('/connectCommandHandler.ts')), hostServer: files.some((url) => url.includes('/src/host-server/')) };
  assert.deepEqual(loaded, { connect: true, hostServer: false });
});

test('host-server connect, asked for a command over SSH, says it reached the container, not an SSH host', async () => {
  // Given
  const asked = { SSH_ORIGINAL_COMMAND: 'cat .floqix/pairing' };

  // When
  const app = new HostServerCommand(['connect'], place(), asked);
  await app.ended();

  // Then
  assert.match(app.errors(), /This is Floqix's container, not an SSH host\./);
});

test('host-server connect, asked for a command over SSH, ends with code 1', async () => {
  // Given
  const asked = { SSH_ORIGINAL_COMMAND: 'cat .floqix/pairing' };

  // When
  const code = await new HostServerCommand(['connect'], place(), asked).ended();

  // Then
  assert.equal(code, 1);
});

test('the server on an SSH host rejects an app that expects the container', async (t) => {
  // Given
  const where = place();
  await serving(t, where, { HOST_SERVER_KIND: 'ssh-host' });
  const hello = { id: 1, method: 'hello', params: { protocol: Protocol.VERSION, kind: 'container' } };

  // When
  const app = await connect(where, [hello], '"id":1');

  // Then
  assert.deepEqual(JSON.parse(app.output()), { id: 1, error: { message: "This is an SSH host, not Floqix's container." } });
});

test('host-server stdio answers the app over its own input and output', async (t) => {
  // Given
  const server = new HostServerCommand(['stdio'], place(), { HOST_SERVER_KIND: 'local-machine' });
  t.after(() => server.child.stdin.end());

  // When
  server.child.stdin.write(`${JSON.stringify({ id: 1, method: 'hello', params: { protocol: Protocol.VERSION, kind: 'local-machine' } })}\n`);
  await Wait.until(() => server.output().includes('\n'));

  // Then
  assert.deepEqual(JSON.parse(server.output()), { id: 1, result: { protocol: Protocol.VERSION, version: '', keepsCopies: true, loadsCopies: true } });
});

test('host-server stdio answers what came in before its input ended, as an update that tries it out asks it', async () => {
  // Given
  const server = new HostServerCommand(['stdio'], place());

  // When
  server.child.stdin.end(`${JSON.stringify(REQUESTS[0])}\n`);
  await server.ended();

  // Then
  assert.deepEqual(JSON.parse(server.output()), { id: 1, result: { protocol: Protocol.VERSION, version: '', keepsCopies: true, loadsCopies: true } });
});

// Version 1.7.11 tries a newer one out with the data folder that it's using itself (see "Updating
// itself" in CLAUDE.md, beside src/).
test('host-server stdio leaves its data folder alone as it says hello, as an update that tries it out can be using that', async () => {
  // Given
  const where = place();
  const server = new HostServerCommand(['stdio'], where);

  // When
  server.child.stdin.end(`${JSON.stringify(REQUESTS[0])}\n`);
  await server.ended();

  // Then
  assert.deepEqual(fs.readdirSync(where.data), []);
});

test('host-server stdio ends its claude, and then itself, once the app has gone', async () => {
  // Given
  const server = new HostServerCommand(['stdio'], place(), { HOST_SERVER_KIND: 'local-machine' });
  const claude = { program: process.execPath, env: process.env };
  const start = { process: 'chat', args: ['-e', 'setInterval(() => {}, 1000); console.log("started")'], claude };
  server.child.stdin.write(`${JSON.stringify(REQUESTS[0])}\n${JSON.stringify({ id: 2, method: 'start', params: start })}\n`);
  await Wait.until(() => server.output().includes('started'));
  const pid = Number(/"pid":(\d+)/.exec(server.output())?.[1]);

  // When
  server.child.stdin.end();
  await server.ended();

  // Then
  assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' });
});

test('host-server gives a claude whose links the app opens the browser it was told of', async (t) => {
  // Given
  const where = place();
  await serving(t, where, { ...MOCK_CLAUDE, HOST_SERVER_BROWSER: '/the/browser' });

  // When
  const answers = await answersTo(where, [REQUESTS[0], ...claudeGiven('signing-in', ['env BROWSER'], { links: true })], '{\\"env\\":');

  // Then
  assert.ok(answers.includes('{\\"env\\":\\"/the/browser\\"}'), answers);
});

test('host-server updates Claude Code as it starts, when it’s told to', async (t) => {
  // Given
  const where = place();

  // When
  const server = await serving(t, where, { ...MOCK_CLAUDE, HOST_SERVER_UPDATE_CLAUDE: '1' });
  await Wait.until(() => server.errors().includes('claude update:'));

  // Then
  assert.match(server.errors(), /claude update: The mock claude is up to date$/m);
});

test('host-server checks its host for the app, which passes but for a Claude Code that isn’t there', async (t) => {
  // Given
  const where = place();
  await serving(t, where, { PATH: TempFolder.make() });
  const app = new HostServerCommand(['connect'], where);
  t.after(() => app.child.kill());

  // When
  app.child.stdin.write(`${JSON.stringify(REQUESTS[0])}\n${JSON.stringify({ id: 2, method: 'health', params: { now: true } })}\n`);
  await Wait.until(() => app.output().includes('"id":2'));

  // Then
  assert.match(app.output(), /"failed":\["claude"\].*"problem":"not-installed"/);
});

test('host-server stdio checks the local machine, and the claude that the app gives', async (t) => {
  // Given
  const server = new HostServerCommand(['stdio'], place(), { HOST_SERVER_KIND: 'local-machine' });
  t.after(() => server.child.stdin.end());
  const claude = { program: 'a-claude-that-is-not-there', env: {} };

  // When
  server.child.stdin.write(`${JSON.stringify(REQUESTS[0])}\n${JSON.stringify({ id: 2, method: 'health', params: { now: true, claude } })}\n`);
  await Wait.until(() => server.output().includes('"id":2'));

  // Then
  assert.match(server.output(), /"failed":\["claude"\]/);
});

test('host-server still has the events that its event bus received before it restarted', async (t) => {
  // Given
  const where = place();
  const before = await serving(t, where, MOCK_CLAUDE);
  await answersTo(where, [REQUESTS[0], ...claudeGiven('chat', ['state running', 'exit 0'])], '"type":"exit"');
  // The server stores that the session exited just after it sends the exit, and on Windows, kill()
  // ends it at once, so first it answers something asked after that.
  await answersTo(where, [REQUESTS[0], BUS_EVENTS], '"id":3');
  before.child.kill();
  await before.ended();

  // When
  await serving(t, where);
  const answers = await answersTo(where, [REQUESTS[0], BUS_EVENTS], '"id":3');

  // Then
  assert.deepEqual(statesIn(answers), ['exited', 'running']);
});

test('host-server stdio still has the events that its event bus received before the app restarted', async (t) => {
  // Given
  const where = place();
  const before = new HostServerCommand(['stdio'], where, { HOST_SERVER_KIND: 'local-machine' });
  t.after(() => before.child.kill());
  const start = { process: 'chat', args: ['-e', `console.log(${JSON.stringify(RUNNING)})`], claude: { program: process.execPath, env: process.env } };
  before.child.stdin.write(`${JSON.stringify(REQUESTS[0])}\n${JSON.stringify({ id: 2, method: 'start', params: start })}\n`);
  await Wait.until(() => before.output().includes('"type":"exit"'), START_MS);
  before.child.stdin.end();
  await before.ended();

  // When
  const again = new HostServerCommand(['stdio'], where, { HOST_SERVER_KIND: 'local-machine' });
  t.after(() => again.child.stdin.end());
  again.child.stdin.write(`${JSON.stringify(REQUESTS[0])}\n${JSON.stringify(BUS_EVENTS)}\n`);
  await Wait.until(() => again.output().includes('"id":3'), START_MS);

  // Then
  assert.deepEqual(statesIn(again.output()), ['exited', 'running']);
});

test('host-server says nothing of an update where there’s no Claude Code yet', async (t) => {
  // Given
  const where = place();
  const empty = TempFolder.make();

  // When
  const server = await serving(t, where, { HOST_SERVER_UPDATE_CLAUDE: '1', PATH: empty });
  // An app that came and went, by when the server has found that there's no claude.
  await connect(where);

  // Then
  assert.doesNotMatch(server.errors(), /claude/);
});

test('host-server open-link says why the server rejected a link', async (t) => {
  // Given
  const where = place();
  await serving(t, where);

  // When
  const browser = new HostServerCommand(['open-link', 'https://example.com/sign-in'], where, { HOST_SERVER_PROCESS: 'nobody' });
  await browser.ended();

  // Then
  assert.match(browser.errors(), /There's no process named nobody/);
});

test('host-server open-link exits with code 1 when the server rejected the link', async (t) => {
  // Given
  const where = place();
  await serving(t, where);

  // When
  const code = await new HostServerCommand(['open-link', 'https://example.com/sign-in'], where, { HOST_SERVER_PROCESS: 'nobody' }).ended();

  // Then
  assert.equal(code, 1);
});

test('host-server ends with code 2 given a command it hasn’t got', async () => {
  // Given
  const where = place();

  // When
  const code = await new HostServerCommand(['dance'], where).ended();

  // Then
  assert.equal(code, 2);
});

test('host-server rejects a command it doesn’t have, saying which it has', async () => {
  // Given
  const where = place();

  // When
  const app = new HostServerCommand(['dance'], where);
  await app.ended();

  // Then
  assert.match(app.errors(), /host-server connect/);
});
