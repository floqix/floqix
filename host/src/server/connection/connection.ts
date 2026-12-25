// A connection to the server's socket, which Server.listen makes for each: it reads the
// requests that come in, a line of JSON each, and sends their answers (see protocol.ts).
// What each request asks for is RequestHandlers' to do. It's the listener of the processes
// it follows, which send it their events.
import type net from 'node:net';
import type { Listener } from '../../interfaces/Listener.ts';
import type { Requests } from '../../interfaces/Requests.ts';
import type { Pairing } from '../../pairing.ts';
import type { Processes } from '../../processes/processes.ts';
import type { HostKind, Method, Response } from '../../protocol.ts';
import { Refusal } from '../../refusal.ts';
import { IncomingLines } from './incomingLines.ts';
import { RequestHandlers } from './request-handlers/requestHandlers.ts';

type Id = number | string | null;

export class Connection implements Listener {
  // The longest request a connection may send, in characters. A message to claude can carry
  // images, so it's generous, but it keeps one connection from filling the server's memory.
  private static readonly MAX_REQUEST_LENGTH = 64 * 1024 * 1024;

  private readonly requests: RequestHandlers;
  private readonly log: (message: string) => void;
  // The requests coming in, a line each, with the one still coming kept in pieces until
  // its line ends.
  private readonly incoming = new IncomingLines();
  // Set once the connection is closing, for a request too long, after which nothing more
  // it sends is read.
  private closing = false;
  private readonly socket: net.Socket;

  // Serves one connection (socket): answers its requests, a line each, in the order they
  // come (see protocol.ts for those that take longer), on a server that runs on kind.
  constructor(socket: net.Socket, processes: Processes, log: (message: string) => void, pairing: Pairing | undefined, kind: HostKind) {
    this.socket = socket;
    this.log = log;
    this.requests = new RequestHandlers(processes, this, log, pairing, kind);
    log('a connection opened');

    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => {
      if (this.closing) return;
      for (const line of this.incoming.add(chunk)) if (line.trim()) this.handle(line);
      if (this.incoming.isLongerThan(Connection.MAX_REQUEST_LENGTH)) {
        this.reply({ id: null, error: { message: `A request was longer than ${Connection.MAX_REQUEST_LENGTH} characters, so the connection is closing.` } });
        this.closing = true;
        this.incoming.drop();
        socket.end();
      }
    });
    socket.on('close', () => {
      processes.detachAll(this);
      log('a connection closed');
    });
    // A connection that breaks closes, which is all that's done about it.
    socket.on('error', () => {});
  }

  // Sends text over the connection while it's open: an answer, or events of the processes
  // it follows.
  send(text: string) {
    if (this.socket.writable) this.socket.write(text);
  }

  private static isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private reply(response: Response) {
    this.send(`${JSON.stringify(response)}\n`);
  }

  // Answers the request id, for method, with why it failed (error), which goes to the log
  // too unless the request was only rejected.
  private replyFailure(id: number | string, method: string, error: unknown) {
    if (!(error instanceof Refusal)) this.log(`${method} failed: ${error instanceof Error ? error.stack : String(error)}`);
    this.reply({ id, error: { message: error instanceof Error ? error.message : String(error) } });
  }

  // Answers the request id, for method, once answer has resolved, with what it resolved
  // with, or with why it rejected. The requests after it don't wait for that.
  private replyLater(id: number | string, method: string, answer: Promise<Requests[Method]['result']>) {
    answer.then(
      (result) => this.reply({ id, result }),
      (error: unknown) => this.replyFailure(id, method, error),
    );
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
      const output = this.requests.handle(method, Connection.isObject(request.params) ? request.params : {});
      if (output.result instanceof Promise) this.replyLater(id, method, output.result);
      else this.reply({ id, result: output.result });
      output.afterReply();
    } catch (error) {
      this.replyFailure(id, method, error);
    }
  }
}
