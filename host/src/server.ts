// The host server's socket (see CLAUDE.md, beside src/), which host-server connect joins
// the app to. Each connection sends requests and gets their answers, and the events of
// the processes it follows, a line of JSON each (see protocol.ts).
import fs from 'node:fs';
import net from 'node:net';
import type { Listener } from './interfaces/Listener.ts';
import type { Processes } from './processes.ts';
import { Protocol, type Response } from './protocol.ts';
import { Refusal } from './refusal.ts';

// The longest request a connection may send, in characters. A message to claude can carry
// images, so it's generous, but it keeps one connection from filling the server's memory.
const MAX_REQUEST = 64 * 1024 * 1024;

type Id = number | string | null;
type Params = Record<string, unknown>;

function isObject(value: unknown): value is Params {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// The params a request names (name), each checked to be what it should, as anything can
// come in on a connection. A request the app sent wrong is turned down, saying why.
function text(params: Params, name: string) {
  const value = params[name];
  if (typeof value !== 'string') throw new Refusal(`${name} has to be text.`);
  return value;
}

function texts(params: Params, name: string) {
  const value = params[name];
  if (!Array.isArray(value) || !value.every((each) => typeof each === 'string')) throw new Refusal(`${name} has to be a list of text.`);
  return value;
}

function count(params: Params, name: string, least: number) {
  const value = params[name];
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < least) {
    throw new Refusal(`${name} has to be a whole number, ${least} or more.`);
  }
  return value;
}

function signal(params: Params) {
  if (params.signal === undefined) return undefined;
  const known = Protocol.SIGNALS.find((each) => each === params.signal);
  if (!known) throw new Refusal(`signal has to be one of ${Protocol.SIGNALS.join(', ')}.`);
  return known;
}

// Whether a server answers at socketPath.
function answers(socketPath: string) {
  return new Promise<boolean>((resolve) => {
    const probe = net.connect(socketPath);
    probe.once('connect', () => {
      probe.destroy();
      resolve(true);
    });
    probe.once('error', () => resolve(false));
  });
}

// Listens for connections at socketPath, a Unix socket's path (a named pipe's in the
// tests on Windows), and serves processes to each. A socket file left by a server that
// was killed would keep it from listening, so it goes first, unless a server answers
// there.
export async function listen(socketPath: string, processes: Processes, log: (message: string) => void = () => {}) {
  if (await answers(socketPath)) throw new Error(`A host server is running at ${socketPath} already.`);
  try {
    fs.rmSync(socketPath, { force: true });
  } catch {
    // A named pipe isn't a file, and goes when its server does.
  }
  const server = net.createServer((socket) => serve(socket, processes, log));
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(socketPath, () => {
      server.off('error', reject);
      resolve();
    });
  });
  return server;
}

// Serves one connection (socket): answers its requests, a line each, in the order they
// come. It has to say hello, with the server's protocol, before anything else.
export function serve(socket: net.Socket, processes: Processes, log: (message: string) => void = () => {}) {
  let greeted = false;
  // The request coming in, in pieces, until its line ends.
  let pieces: string[] = [];
  let length = 0;
  // Set once the connection is closing, for a request too long, after which nothing more
  // it sends is read.
  let closing = false;
  // The connection, as the processes it follows send their events to it.
  const listener: Listener = {
    send(text) {
      if (socket.writable) socket.write(text);
    },
  };
  const reply = (response: Response) => listener.send(`${JSON.stringify(response)}\n`);
  log('a connection opened');

  socket.setEncoding('utf8');
  socket.on('data', (chunk: string) => {
    if (closing) return;
    let start = 0;
    for (let end = chunk.indexOf('\n'); end !== -1; end = chunk.indexOf('\n', start)) {
      pieces.push(chunk.slice(start, end));
      const line = pieces.join('');
      pieces = [];
      length = 0;
      start = end + 1;
      if (line.trim()) handle(line);
    }
    if (start < chunk.length) {
      pieces.push(chunk.slice(start));
      length += chunk.length - start;
    }
    if (length > MAX_REQUEST) {
      reply({ id: null, error: { message: `A request was longer than ${MAX_REQUEST} characters, so the connection is closing.` } });
      closing = true;
      pieces = [];
      socket.end();
    }
  });
  socket.on('close', () => {
    processes.detachAll(listener);
    log('a connection closed');
  });
  // A connection that breaks closes, which is all that's done about it.
  socket.on('error', () => {});

  function handle(line: string) {
    let request: unknown;
    try {
      request = JSON.parse(line);
    } catch {
      return reply({ id: null, error: { message: "A request wasn't JSON." } });
    }
    const id: Id = isObject(request) && (typeof request.id === 'number' || typeof request.id === 'string') ? request.id : null;
    if (!isObject(request) || id === null || typeof request.method !== 'string') {
      return reply({ id, error: { message: 'A request has an id, a method and its params.' } });
    }
    const { method } = request;
    try {
      answer(id, method, isObject(request.params) ? request.params : {});
    } catch (error) {
      if (!(error instanceof Refusal)) log(`${method} failed: ${error instanceof Error ? error.stack : String(error)}`);
      reply({ id, error: { message: error instanceof Error ? error.message : String(error) } });
    }
  }

  function answer(id: number | string, method: string, params: Params) {
    if (method === 'hello') {
      const protocol = count(params, 'protocol', 0);
      if (protocol !== Protocol.PROTOCOL) {
        const which = protocol < Protocol.PROTOCOL ? 'the app' : "the host's container";
        throw new Refusal(`The app speaks version ${protocol} of the host server's protocol, and this host speaks ${Protocol.PROTOCOL}: update ${which}.`);
      }
      greeted = true;
      return reply({ id, result: { protocol: Protocol.PROTOCOL } });
    }
    if (!greeted) throw new Refusal('Say hello first, with the version of the protocol the app speaks.');
    switch (method) {
      case 'start':
        return reply({ id, result: processes.start(text(params, 'process'), texts(params, 'args'), text(params, 'cwd'), listener) });
      case 'attach': {
        const { result, follow } = processes.attach(text(params, 'process'), count(params, 'after', 0), listener);
        reply({ id, result });
        return follow();
      }
      case 'detach':
        processes.detach(text(params, 'process'), listener);
        return reply({ id, result: {} });
      case 'write':
        processes.write(text(params, 'process'), count(params, 'input', 1), text(params, 'data'));
        return reply({ id, result: {} });
      case 'end':
        processes.end(text(params, 'process'), count(params, 'input', 1));
        return reply({ id, result: {} });
      case 'kill':
        processes.kill(text(params, 'process'), signal(params));
        return reply({ id, result: {} });
      case 'list':
        return reply({ id, result: { processes: processes.list() } });
      case 'forget':
        processes.forget(text(params, 'process'));
        return reply({ id, result: {} });
      default:
        throw new Refusal(`The host server has no request called ${method}.`);
    }
  }
}
