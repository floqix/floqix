import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import { test, type TestContext } from 'node:test';
import { EventStore } from './eventStore.ts';
import type { EventMessage } from './interfaces/EventMessage.ts';
import type { Requests } from './interfaces/Requests.ts';
import { Processes } from './processes.ts';
import { Protocol, type Method, type Response } from './protocol.ts';
import { Server } from './server.ts';
import { Testing } from './testing.ts';

// A server for the test t, which runs the stand-in for claude, at a socket of its own
// (at). It's closed, and its processes ended, when the test ends.
async function startServer(t: TestContext) {
  const processes = new Processes({ dataDir: Testing.tempFolder(), command: process.execPath, commandArgs: [Testing.FAKE_CLAUDE] });
  const at = Testing.socketPath();
  const server = await Server.listen(at, processes);
  t.after(async () => {
    server.close();
    await processes.shutdown(2000);
  });
  return at;
}

// A connection to the server at at, as the app makes: it sends requests and waits for
// their answers (request, or raw for a line of its own), and keeps the events that come
// (events, until).
async function connectTo(at: string) {
  const socket = net.connect(at);
  await once(socket, 'connect');
  socket.setEncoding('utf8');
  const answers = new Map<number | string | null, (response: Response) => void>();
  const store = new EventStore();
  let partial = '';
  let lastId = 0;
  socket.on('data', (chunk: string) => {
    const lines = (partial + chunk).split('\n');
    partial = lines.pop() ?? '';
    for (const line of lines) {
      // The server's own messages.
      const message = JSON.parse(line) as Response | EventMessage;
      if ('id' in message) answers.get(message.id)?.(message);
      else store.add([message.params]);
    }
  });
  const answer = (id: number | string | null) => new Promise<Response>((resolve) => answers.set(id, resolve));
  return {
    ...store,
    socket,
    request<M extends Method>(method: M, params: Requests[M]['params']) {
      const id = ++lastId;
      const answered = answer(id);
      socket.write(`${JSON.stringify({ id, method, params })}\n`);
      return answered;
    },
    raw(line: string, id: number | string | null) {
      const answered = answer(id);
      socket.write(`${line}\n`);
      return answered;
    },
    async close() {
      socket.end();
      await once(socket, 'close');
    },
  };
}

function resultOf(response: Response) {
  assert.ok('result' in response, JSON.stringify(response));
  return response.result;
}

function errorOf(response: Response) {
  assert.ok('error' in response, JSON.stringify(response));
  return response.error.message;
}

// The processes in an answer to list.
function processesOf(response: Response) {
  const result = resultOf(response);
  assert.ok('processes' in result, JSON.stringify(result));
  return result.processes;
}

test('answers an app only once it has said hello with the server’s protocol', async (t) => {
  const app = await connectTo(await startServer(t));
  assert.match(errorOf(await app.request('list', {})), /Say hello first/);
  assert.match(errorOf(await app.request('hello', { protocol: Protocol.PROTOCOL + 1 })), /update the host's container/);
  assert.match(errorOf(await app.request('hello', { protocol: Protocol.PROTOCOL - 1 })), /update the app/);
  assert.deepEqual(resultOf(await app.request('hello', { protocol: Protocol.PROTOCOL })), { protocol: Protocol.PROTOCOL });
  assert.deepEqual(resultOf(await app.request('list', {})), { processes: [] });
  await app.close();
});

test('turns down what it can’t take, says why, and goes on', async (t) => {
  const app = await connectTo(await startServer(t));
  await app.request('hello', { protocol: Protocol.PROTOCOL });
  assert.match(errorOf(await app.raw('not json', null)), /wasn't JSON/);
  assert.match(errorOf(await app.raw('{"id": 7, "params": {}}', 7)), /has an id, a method/);
  assert.match(errorOf(await app.raw('{"id": 8, "method": "dance", "params": {}}', 8)), /no request called dance/);
  assert.match(errorOf(await app.raw('{"id": 9, "method": "start", "params": {"process": 1}}', 9)), /process has to be text/);
  assert.match(errorOf(await app.raw('{"id": 10, "method": "attach", "params": {"process": "x", "after": -1}}', 10)), /after has to be a whole number/);
  assert.match(errorOf(await app.raw('{"id": 11, "method": "kill", "params": {"process": "x", "signal": "SIGSTOP"}}', 11)), /signal has to be one of/);
  assert.match(errorOf(await app.request('write', { process: 'nobody', input: 1, data: 'hi\n' })), /no process named nobody/);
  assert.deepEqual(resultOf(await app.request('list', {})), { processes: [] });
  await app.close();
});

test('keeps a process running through a dropped connection, and catches the app up after', async (t) => {
  const at = await startServer(t);
  const cwd = Testing.tempFolder();
  const first = await connectTo(at);
  await first.request('hello', { protocol: Protocol.PROTOCOL });
  assert.deepEqual(resultOf(await first.request('start', { process: 'chat', args: ['-p'], cwd })), { seq: 0, input: 0, running: true });
  resultOf(await first.request('write', { process: 'chat', input: 1, data: 'one\n' }));
  await first.until((events) => Testing.printed(events).length === 2);
  const seen = first.events.length;
  // Dropped, as when the network goes.
  first.socket.destroy();

  const second = await connectTo(at);
  await second.request('hello', { protocol: Protocol.PROTOCOL });
  resultOf(await second.request('write', { process: 'chat', input: 2, data: 'two\n' }));
  // Sent again, as the app sends what it isn't sure arrived, and written once.
  resultOf(await second.request('write', { process: 'chat', input: 2, data: 'two\n' }));
  resultOf(await second.request('end', { process: 'chat', input: 3 }));
  const processes = async () => processesOf(await second.request('list', {}));
  await Testing.waitFor(async () => !(await processes())[0].running);
  // Events go only to a connection that follows the process.
  assert.equal(second.events.length, 0);

  const state = resultOf(await second.request('attach', { process: 'chat', after: seen }));
  await second.until(Testing.ended);
  assert.equal(second.events[0].seq, seen + 1);
  assert.deepEqual(state, { seq: seen + second.events.length, input: 3, running: false });
  assert.deepEqual(Testing.printed([...first.events, ...second.events]).slice(1), [{ echo: 'one' }, { echo: 'two' }, { bye: true }]);
  resultOf(await second.request('forget', { process: 'chat' }));
  assert.deepEqual(await processes(), []);
  await second.close();
});

test('stops sending a connection the events of a process it has detached from', async (t) => {
  const app = await connectTo(await startServer(t));
  await app.request('hello', { protocol: Protocol.PROTOCOL });
  resultOf(await app.request('start', { process: 'quiet', args: [], cwd: Testing.tempFolder() }));
  await app.until((events) => Testing.printed(events).length === 1);
  resultOf(await app.request('detach', { process: 'quiet' }));
  const before = app.events.length;
  resultOf(await app.request('write', { process: 'quiet', input: 1, data: 'unheard\n' }));
  resultOf(await app.request('kill', { process: 'quiet', signal: 'SIGKILL' }));
  await Testing.waitFor(async () => !processesOf(await app.request('list', {}))[0].running);
  assert.equal(app.events.length, before);
  await app.close();
});

test('won’t listen where a server answers already', async (t) => {
  const at = await startServer(t);
  await assert.rejects(Server.listen(at, new Processes({ dataDir: Testing.tempFolder() })), /running at .* already/);
});

test(
  'listens where a server that was killed left its socket file',
  { skip: process.platform === 'win32' && 'a named pipe, which Windows has for a socket, leaves no file' },
  async (t) => {
    const at = Testing.socketPath();
    fs.writeFileSync(at, '');
    const server = await Server.listen(at, new Processes({ dataDir: Testing.tempFolder() }));
    t.after(() => server.close());
    const app = await connectTo(at);
    assert.deepEqual(resultOf(await app.request('hello', { protocol: Protocol.PROTOCOL })), { protocol: Protocol.PROTOCOL });
    await app.close();
  },
);
