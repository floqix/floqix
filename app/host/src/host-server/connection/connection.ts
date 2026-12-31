// A connection of the app's to the host server (see HostServer.serve): one to its socket, or its
// own stdin and stdout. It reads the requests that come in, a line of JSON each, and sends their
// answers (see protocol.ts). What each request asks for is RequestHandlers' to do. It's the
// listener of the processes it follows, which send it their events.
import type { Readable, Writable } from 'node:stream';
import { IncomingLines } from '../../incoming-lines/incomingLines.ts';
import type { Listener } from '../interfaces/Listener.ts';
import type { Processes } from '../processes/processes.ts';
import type { Requests } from '../../protocol/interfaces/Requests.ts';
import type { Response } from '../../protocol/interfaces/Response.ts';
import type { Method } from '../../protocol/protocol.ts';
import { Refusal } from '../../protocol/refusal.ts';
import type { ConnectionOptions } from './ConnectionOptions.ts';
import { IncomingRequest } from './incomingRequest.ts';
import { InvalidRequest } from './invalidRequest.ts';
import { RequestHandlers } from './request-handlers/requestHandlers.ts';
import type { RequestOutput } from './request-handlers/requestOutput.ts';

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
  private readonly output: Writable;

  // Serves one connection: answers the requests that come in on input, a line each, in the
  // order they come (see protocol.ts for those that take longer), on output, which is the same
  // stream for a socket, on the server that options says.
  constructor(input: Readable, output: Writable, processes: Processes, log: (message: string) => void, options: ConnectionOptions) {
    this.output = output;
    this.log = log;
    this.requests = new RequestHandlers(processes, this, log, options);
    log('a connection opened');

    input.setEncoding('utf8');
    input.on('data', (chunk: string) => {
      if (this.closing) return;
      for (const line of this.incoming.add(chunk)) if (line.trim()) this.handle(line);
      if (this.incoming.isLongerThan(Connection.MAX_REQUEST_LENGTH)) {
        this.reply({ error: { message: `A request was longer than ${Connection.MAX_REQUEST_LENGTH} characters, so the connection is closing.` } });
        this.closing = true;
        this.incoming.drop();
        output.end();
      }
    });
    input.on('close', () => {
      processes.detachAll(this);
      options.health?.leave(this);
      log('a connection closed');
    });
    // A connection that breaks closes, which is all that's done about it.
    input.on('error', () => {});
    output.on('error', () => {});
  }

  // Sends text over the connection while it's open: an answer, or events of the processes
  // it follows.
  send(text: string) {
    if (this.output.writable) this.output.write(text);
  }

  private reply(response: Response) {
    this.send(`${JSON.stringify(response)}\n`);
  }

  // Answers the request id, for method, with why it failed (error), which goes to the log
  // too unless the request was only rejected.
  private replyFailure(id: unknown, method: string, error: unknown) {
    if (!(error instanceof Refusal)) this.log(`${method} failed: ${error instanceof Error ? error.stack : String(error)}`);
    this.reply({ id, error: { message: error instanceof Error ? error.message : String(error) } });
  }

  // Answers the request id, for method, once later, the answer of its output, has resolved,
  // with what it resolved with, or with why it rejected. The requests after it don't wait for
  // that.
  private async replyLater(id: unknown, method: string, output: RequestOutput, later: Promise<Requests[Method]['result']>) {
    try {
      this.reply({ id, result: await later });
    } catch (error) {
      this.replyFailure(id, method, error);
      return;
    }
    output.afterReply();
  }

  // Answers the request in line, or says why line isn't one.
  private handle(line: string) {
    try {
      this.carryOut(IncomingRequest.read(line));
    } catch (error) {
      if (!(error instanceof InvalidRequest)) throw error;
      this.reply({ id: error.id, error: { message: error.message } });
    }
  }

  // Has request carried out, and answers it with what came of it.
  private carryOut({ id, method, params }: IncomingRequest) {
    try {
      const output = this.requests.handle(method, params);
      if (output.later) {
        void this.replyLater(id, method, output, output.later);
        return;
      }
      this.reply({ id, result: output.result });
      output.afterReply();
    } catch (error) {
      this.replyFailure(id, method, error);
    }
  }
}
