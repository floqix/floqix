// For the host server's tests (hostServer.test.ts): a connection to the server's socket, made as
// the app makes one, which keeps what passes over it: each request it sent with its answer
// (asked), and the events that come, as an EventRecorder does (events, until). It sends a
// request and resolves with its answer (request), or a line of its own (raw).
import { once } from 'node:events';
import net from 'node:net';
import { EventRecorder } from '../test-helpers/eventRecorder.ts';
import { IdSource } from '../test-helpers/idSource.ts';
import type { Requests } from '../protocol/interfaces/Requests.ts';
import type { Method } from '../protocol/protocol.ts';
import type { Response } from '../protocol/interfaces/Response.ts';
import type { ServerMessage } from '../protocol/interfaces/ServerMessage.ts';

export class RecordingConnection extends EventRecorder {
  readonly socket: net.Socket;
  readonly asked: { method: Method; response: Response }[] = [];
  // What's done with the answer to each request sent, by its ID.
  private readonly answers = new Map<unknown, (response: Response) => void>();
  private readonly ids = new IdSource();
  // What has come of a line that hasn't ended yet.
  private partial = '';

  private constructor(socket: net.Socket) {
    super();
    this.socket = socket;
    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => this.read(chunk));
  }

  // Connects to the server at at, and resolves once it has.
  static async open(at: string) {
    const socket = net.connect(at);
    await once(socket, 'connect');
    return new RecordingConnection(socket);
  }

  // Sends the request method, with params, and resolves with the server's answer, which it
  // keeps with the request (asked).
  async request<M extends Method>(method: M, params: Requests[M]['params']) {
    const id = this.ids.newId();
    const answered = this.answer(id);
    this.socket.write(`${JSON.stringify({ id, method, params })}\n`);
    const response = await answered;
    this.asked.push({ method, response });
    return response;
  }

  // Sends line as a request of its own, and resolves with the answer to the request id, or
  // to a line without one.
  raw(line: string, id?: unknown) {
    const answered = this.answer(id);
    this.socket.write(`${line}\n`);
    return answered;
  }

  // Closes the connection, unless it has been already, and resolves once it has.
  async close() {
    if (this.socket.destroyed) return;
    this.socket.end();
    await once(this.socket, 'close');
  }

  // Resolves with the answer to the request id, once it comes.
  private answer(id?: unknown) {
    return new Promise<Response>((resolve) => this.answers.set(id, resolve));
  }

  private read(chunk: string) {
    const lines = (this.partial + chunk).split('\n');
    this.partial = lines.pop() ?? '';
    for (const line of lines) {
      // The server's own messages.
      const message = JSON.parse(line) as ServerMessage;
      if (message.params) this.add([message.params]);
      else this.answers.get(message.id)?.(message);
    }
  }
}
