// A connection of the app's to the server: one to its socket, which Server.listen makes for
// each, or the server's own stdin and stdout (see StdioCommandHandler). It reads the requests that come in, a line of JSON each, and sends their answers (see protocol.ts).
// What each request asks for is RequestHandlers' to do. It's the listener of the processes
// it follows, which send it their events.
import type { Readable, Writable } from 'node:stream';
import type { BusEventStore } from '../../busEventStore.ts';
import type { HostServerUpdate } from '../../host-server-update/hostServerUpdate.ts';
import type { HostHealth } from '../../hostHealth.ts';
import { IncomingLines } from '../../incomingLines.ts';
import type { Listener } from '../../interfaces/Listener.ts';
import type { Pairing } from '../../pairing.ts';
import type { Processes } from '../../processes/processes.ts';
import type { HostKind, Response } from '../../protocol.ts';
import { Refusal } from '../../refusal.ts';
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
  // stream for a socket, on a server that runs on kind, at version, and checks its host's
  // health (health), updates itself (update) and stores the events that its event bus receives
  // (busEvents), if it does.
  constructor(
    input: Readable,
    output: Writable,
    processes: Processes,
    log: (message: string) => void,
    pairing: Pairing | undefined,
    kind: HostKind,
    version: string,
    health?: HostHealth,
    update?: HostServerUpdate,
    busEvents?: BusEventStore,
  ) {
    this.output = output;
    this.log = log;
    this.requests = new RequestHandlers(processes, this, log, pairing, kind, version, health, update, busEvents);
    log('a connection opened');

    input.setEncoding('utf8');
    input.on('data', (chunk: string) => {
      if (this.closing) return;
      for (const line of this.incoming.add(chunk)) if (line.trim()) this.handle(line);
      if (this.incoming.isLongerThan(Connection.MAX_REQUEST_LENGTH)) {
        this.reply({ id: null, error: { message: `A request was longer than ${Connection.MAX_REQUEST_LENGTH} characters, so the connection is closing.` } });
        this.closing = true;
        this.incoming.drop();
        output.end();
      }
    });
    input.on('close', () => {
      processes.detachAll(this);
      health?.leave(this);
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
  private replyFailure(id: number | string, method: string, error: unknown) {
    if (!(error instanceof Refusal)) this.log(`${method} failed: ${error instanceof Error ? error.stack : String(error)}`);
    this.reply({ id, error: { message: error instanceof Error ? error.message : String(error) } });
  }

  // Answers the request id, for method, once output's answer has resolved, with what it
  // resolved with, or with why it rejected. The requests after it don't wait for that.
  private async replyLater(id: number | string, method: string, output: RequestOutput) {
    try {
      this.reply({ id, result: await output.result });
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
      if (output.result instanceof Promise) {
        void this.replyLater(id, method, output);
        return;
      }
      this.reply({ id, result: output.result });
      output.afterReply();
    } catch (error) {
      this.replyFailure(id, method, error);
    }
  }
}
