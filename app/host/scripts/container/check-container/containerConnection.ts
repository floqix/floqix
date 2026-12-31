// For the image's check (see CheckContainer, beside this file): a connection to the host server in a
// container, as the app makes one through ssh, made with docker exec's `host-server
// connect`. It sends requests and resolves with their results (request), and keeps the
// events that come, as an EventRecorder does (events, until). close ends it as the app
// does, and drop as a network that goes does, without a word.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { once } from 'node:events';
import { EventRecorder } from '../../../src/test-helpers/eventRecorder.ts';
import { IdSource } from '../../../src/test-helpers/idSource.ts';
import type { Requests } from '../../../src/protocol/interfaces/Requests.ts';
import type { Response } from '../../../src/protocol/interfaces/Response.ts';
import type { ServerMessage } from '../../../src/protocol/interfaces/ServerMessage.ts';
import type { Method } from '../../../src/protocol/protocol.ts';

export class ContainerConnection extends EventRecorder {
  // How long a request waits for its answer, in ms.
  private static readonly ANSWER_MS = 30000;

  private readonly child: ChildProcessWithoutNullStreams;
  // What's done with the answer to each request sent, by its ID.
  private readonly answers = new Map<number, (response: Response) => void>();
  private readonly ids = new IdSource();
  // What has come of a line that hasn't ended yet.
  private partial = '';

  // A connection to the host server in the container named container.
  constructor(container: string) {
    super();
    this.child = spawn('docker', ['exec', '-i', container, 'host-server', 'connect']);
    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (chunk: string) => this.read(chunk));
    // Writing after a drop fails, which the drop meant to happen.
    this.child.stdin.on('error', () => {});
  }

  // Sends the request method, with params, and resolves with the server's result. Fails
  // when the server rejects it, saying why, or doesn't answer in time.
  async request<M extends Method>(method: M, params: Requests[M]['params']) {
    const id = this.ids.newId();
    const answered = new Promise<Response>((resolve) => this.answers.set(id, resolve));
    this.child.stdin.write(`${JSON.stringify({ id, method, params })}\n`);
    const response = await ContainerConnection.within(answered, ContainerConnection.ANSWER_MS, `The host server didn't answer ${method}.`);
    if (response.error) throw new Error(`The host server rejected ${method}: ${response.error.message}`);
    // The server answers each method with that method's result (see Requests).
    return response.result as Requests[M]['result'];
  }

  // Ends the connection as the app does, ending its input, and resolves once it has ended.
  async close() {
    this.child.stdin.end();
    await this.exited();
  }

  // Ends the connection as a network that goes does, without a word, and resolves once it
  // has ended.
  async drop() {
    this.child.kill('SIGKILL');
    await this.exited();
  }

  // Waits for promise, failing with message after ms.
  private static async within<T>(promise: Promise<T>, ms: number, message: string) {
    const late = Promise.withResolvers<never>();
    const timer = setTimeout(() => late.reject(new Error(message)), ms);
    try {
      return await Promise.race([promise, late.promise]);
    } finally {
      clearTimeout(timer);
    }
  }

  // Resolves once the connection's docker exec has ended, as it may have already.
  private async exited() {
    if (this.child.exitCode === null && this.child.signalCode === null) await once(this.child, 'exit');
  }

  private read(chunk: string) {
    const lines = (this.partial + chunk).split('\n');
    this.partial = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.trim()) continue;
      // The host server's own messages.
      const message = JSON.parse(line) as ServerMessage;
      if (message.params) this.add([message.params]);
      else if (typeof message.id === 'number') this.answers.get(message.id)?.(message);
    }
  }
}
