// The host server's socket (see CLAUDE.md, beside src/), which host-server connect joins
// the app to. Each connection sends requests and gets their answers, and the events of
// the processes it follows, a line of JSON each (see protocol.ts).
import fs from 'node:fs';
import net from 'node:net';
import type { Listener } from './interfaces/Listener.ts';
import type { Processes } from './processes.ts';
import { Protocol, type Response } from './protocol.ts';
import { Refusal } from './refusal.ts';

type Id = number | string | null;
type Params = Record<string, unknown>;

export class Server {
  // Whether a server answers at socketPath.
  private static answers(socketPath: string) {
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
  static async listen(socketPath: string, processes: Processes, log: (message: string) => void = () => {}) {
    if (await Server.answers(socketPath)) throw new Error(`A host server is running at ${socketPath} already.`);
    Server.removeOldSocketFile(socketPath);
    const server = net.createServer((socket) => new Connection(socket, processes, log));
    await Server.startListening(server, socketPath);
    return server;
  }

  // Removes the socket file at socketPath that a server that was killed left there.
  private static removeOldSocketFile(socketPath: string) {
    try {
      fs.rmSync(socketPath, { force: true });
    } catch {
      // A named pipe isn't a file, and goes when its server does.
    }
  }

  // Has server listen at socketPath, and resolves once it does, or rejects with why it
  // can't.
  private static startListening(server: net.Server, socketPath: string) {
    return new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(socketPath, () => {
        server.off('error', reject);
        resolve();
      });
    });
  }
}

// A connection to the socket, which listen makes for each.
class Connection {
  // The longest request a connection may send, in characters. A message to claude can carry
  // images, so it's generous, but it keeps one connection from filling the server's memory.
  private static readonly MAX_REQUEST = 64 * 1024 * 1024;

  private readonly processes: Processes;
  private readonly log: (message: string) => void;
  private greeted = false;
  // The request coming in, in pieces, until its line ends.
  private pieces: string[] = [];
  private length = 0;
  // Set once the connection is closing, for a request too long, after which nothing more
  // it sends is read.
  private closing = false;
  // The connection, as the processes it follows send their events to it.
  private readonly listener: Listener;

  // Serves one connection (socket): answers its requests, a line each, in the order they
  // come. It has to say hello, with the server's protocol, before anything else.
  constructor(socket: net.Socket, processes: Processes, log: (message: string) => void) {
    this.processes = processes;
    this.log = log;
    this.listener = {
      send(text) {
        if (socket.writable) socket.write(text);
      },
    };
    log('a connection opened');

    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => {
      if (this.closing) return;
      let start = 0;
      for (let end = chunk.indexOf('\n'); end !== -1; end = chunk.indexOf('\n', start)) {
        this.pieces.push(chunk.slice(start, end));
        const line = this.pieces.join('');
        this.pieces = [];
        this.length = 0;
        start = end + 1;
        if (line.trim()) this.handle(line);
      }
      if (start < chunk.length) {
        this.pieces.push(chunk.slice(start));
        this.length += chunk.length - start;
      }
      if (this.length > Connection.MAX_REQUEST) {
        this.reply({ id: null, error: { message: `A request was longer than ${Connection.MAX_REQUEST} characters, so the connection is closing.` } });
        this.closing = true;
        this.pieces = [];
        socket.end();
      }
    });
    socket.on('close', () => {
      processes.detachAll(this.listener);
      log('a connection closed');
    });
    // A connection that breaks closes, which is all that's done about it.
    socket.on('error', () => {});
  }

  private static isObject(value: unknown): value is Params {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  // The params a request names (name), each checked to be what it should, as anything can
  // come in on a connection. A request the app sent wrong is turned down, saying why.
  private static text(params: Params, name: string) {
    const value = params[name];
    if (typeof value !== 'string') throw new Refusal(`${name} has to be text.`);
    return value;
  }

  private static texts(params: Params, name: string) {
    const value = params[name];
    if (!Array.isArray(value) || !value.every((each) => typeof each === 'string')) throw new Refusal(`${name} has to be a list of text.`);
    return value;
  }

  private static count(params: Params, name: string, least: number) {
    const value = params[name];
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < least) {
      throw new Refusal(`${name} has to be a whole number, ${least} or more.`);
    }
    return value;
  }

  private static signal(params: Params) {
    if (params.signal === undefined) return undefined;
    const known = Protocol.SIGNALS.find((each) => each === params.signal);
    if (!known) throw new Refusal(`signal has to be one of ${Protocol.SIGNALS.join(', ')}.`);
    return known;
  }

  private reply(response: Response) {
    this.listener.send(`${JSON.stringify(response)}\n`);
  }

  private handle(line: string) {
    let request: unknown;
    try {
      request = JSON.parse(line);
    } catch {
      return this.reply({ id: null, error: { message: "A request wasn't JSON." } });
    }
    const id: Id = Connection.isObject(request) && (typeof request.id === 'number' || typeof request.id === 'string') ? request.id : null;
    if (!Connection.isObject(request) || id === null || typeof request.method !== 'string') {
      return this.reply({ id, error: { message: 'A request has an id, a method and its params.' } });
    }
    const { method } = request;
    try {
      this.answer(id, method, Connection.isObject(request.params) ? request.params : {});
    } catch (error) {
      if (!(error instanceof Refusal)) this.log(`${method} failed: ${error instanceof Error ? error.stack : String(error)}`);
      this.reply({ id, error: { message: error instanceof Error ? error.message : String(error) } });
    }
  }

  private answer(id: number | string, method: string, params: Params) {
    if (method === 'hello') {
      const protocol = Connection.count(params, 'protocol', 0);
      if (protocol !== Protocol.PROTOCOL) {
        const which = protocol < Protocol.PROTOCOL ? 'the app' : "the host's container";
        throw new Refusal(`The app speaks version ${protocol} of the host server's protocol, and this host speaks ${Protocol.PROTOCOL}: update ${which}.`);
      }
      this.greeted = true;
      return this.reply({ id, result: { protocol: Protocol.PROTOCOL } });
    }
    if (!this.greeted) throw new Refusal('Say hello first, with the version of the protocol the app speaks.');
    const { processes, listener } = this;
    switch (method) {
      case 'start':
        return this.reply({ id, result: processes.start(Connection.text(params, 'process'), Connection.texts(params, 'args'), Connection.text(params, 'cwd'), listener) });
      case 'attach': {
        const { result, follow } = processes.attach(Connection.text(params, 'process'), Connection.count(params, 'after', 0), listener);
        this.reply({ id, result });
        return follow();
      }
      case 'detach':
        processes.detach(Connection.text(params, 'process'), listener);
        return this.reply({ id, result: {} });
      case 'write':
        processes.write(Connection.text(params, 'process'), Connection.count(params, 'input', 1), Connection.text(params, 'data'));
        return this.reply({ id, result: {} });
      case 'end':
        processes.end(Connection.text(params, 'process'), Connection.count(params, 'input', 1));
        return this.reply({ id, result: {} });
      case 'kill':
        processes.kill(Connection.text(params, 'process'), Connection.signal(params));
        return this.reply({ id, result: {} });
      case 'list':
        return this.reply({ id, result: { processes: processes.list() } });
      case 'forget':
        processes.forget(Connection.text(params, 'process'));
        return this.reply({ id, result: {} });
      default:
        throw new Refusal(`The host server has no request called ${method}.`);
    }
  }
}
