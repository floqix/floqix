// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a connection to the host server in the app's container on a host (see
// app/host/CLAUDE.md, at the repository's root), through the command that joins the two
// (ConnectCommand): docker exec on the local machine, or ssh to a remote host, running
// host-server connect there (see HostReach). It speaks the host server's protocol
// (app/host/src/protocol.ts), a line of JSON each way: it sends the app's requests and
// resolves each with its answer (request), and hands on the events of the processes the
// connection follows as they come (onEvent). open says hello first, as the server takes
// nothing else before it, and keeps the version the server answers with (version), and
// whether it can update itself (updatesItself).
//
// The connection ends when the command does, as when the network drops or the container
// stops, or when it's closed (close): a request still waiting for its answer then rejects
// with why, and onClose says so. One that nothing comes through any more, though the command
// runs on, doesn't end by itself: silentFor says how long that has been.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import crypto from 'node:crypto';
import type { EventMessage } from '../../../host/src/interfaces/EventMessage.ts';
import type { Requests } from '../../../host/src/interfaces/Requests.ts';
import type { HostKind, Method, ProcessEvent, Response } from '../../../host/src/protocol.ts';
import type { HostVersion } from './bridge.ts';
import { JsonLines } from './jsonLines.main.ts';

// What joins the app to a host server: docker exec or ssh running host-server connect
// (see Docker.connect and Ssh.connect), started, whose stdin and stdout are the
// connection's and whose stderr says what went wrong, or a mock of them (see
// MockHostServer). The connection ends as its output does, and kill ends it.
export type ConnectCommand = Pick<ChildProcessWithoutNullStreams, 'stdin' | 'stdout' | 'stderr' | 'kill'>;

// A request sent that hasn't been answered yet: what waits for its answer, and its size, in
// bytes.
type UnansweredRequest = { answer: PromiseWithResolvers<unknown>; bytes: number };

export class HostServerConnection {
  // The version of the host server's protocol that the app speaks, as Protocol.VERSION in
  // app/host/src/protocol.ts gives it: the server answers hello only when the app speaks its
  // own. It's a copy, so change the two together.
  static readonly PROTOCOL_VERSION = 1;

  // How long open waits for the server to answer hello, in ms, before it times out: the
  // command has started by then, so this is the container answering.
  private static readonly HELLO_MS = 20_000;

  // The most of what the command says on stderr that's kept, its last, to say why the
  // connection ended.
  private static readonly MAX_ERRORS = 4096;

  // The slowest that requests are taken to go to a host, in bytes a second (see silentFor).
  private static readonly SLOW_NETWORK = 16 * 1024;

  // What a host server says of a method it doesn't have, which has been worded in two ways.
  private static readonly NO_SUCH_METHOD = /^The host server has no (?:method|request) called /;

  private readonly command: ConnectCommand;
  // What the server sends: the answers to requests, and the events of the processes the
  // connection follows, a line each.
  private readonly received = new JsonLines<Response | EventMessage>();
  // The requests sent that haven't been answered yet, by their IDs.
  private readonly unanswered = new Map<string, UnansweredRequest>();
  private readonly eventListeners = new Set<(event: ProcessEvent) => void>();
  private readonly closeListeners = new Set<() => void>();
  // When something last came from the server, as a Date.now() time.
  private heardAt = Date.now();
  // The end of what the command has said on stderr.
  private errors = '';
  // Why the connection ended, once it has.
  private endedBecause: string | undefined;
  // The version the server answered hello with, or null for one from before servers said,
  // and whether it said that it can update itself.
  private serverVersion: HostVersion = null;
  private serverUpdatesItself = false;

  private constructor(command: ConnectCommand) {
    this.command = command;
    command.stdout.setEncoding('utf8');
    command.stdout.on('data', (chunk: string) => {
      this.heardAt = Date.now();
      for (const message of this.received.read(chunk)) this.handle(message);
    });
    command.stdout.on('close', () => this.end(HostServerConnection.lastLine(this.errors) || 'The host server closed the connection.'));
    // A broken output closes too, which says the rest.
    command.stdout.on('error', () => {});
    command.stderr.setEncoding('utf8');
    command.stderr.on('data', (chunk: string) => {
      this.errors = (this.errors + chunk).slice(-HostServerConnection.MAX_ERRORS);
    });
    // What's written once the command has ended goes nowhere, which its output closing says.
    command.stdin.on('error', () => {});
  }

  // A connection through command, once the host server has answered hello, or a rejection
  // with what went wrong: the command ending first, as when the host can't be reached or
  // its container isn't running, the server running on another kind of host than kind (see
  // WrongHostKind) or speaking another version of the protocol, or no answer within HELLO_MS.
  static async open(command: ConnectCommand, kind: HostKind): Promise<HostServerConnection> {
    const connection = new HostServerConnection(command);
    const late = setTimeout(() => connection.endWith("The host server didn't answer."), HostServerConnection.HELLO_MS);
    try {
      const { version, updatesItself } = await connection.request('hello', { protocol: HostServerConnection.PROTOCOL_VERSION, kind });
      connection.serverVersion = version ?? null;
      connection.serverUpdatesItself = updatesItself ?? false;
      return connection;
    } catch (error) {
      connection.close();
      throw error;
    } finally {
      clearTimeout(late);
    }
  }

  // Sends the host server a request (see Requests in app/host/src/interfaces/Requests.ts), and
  // resolves with its answer, or rejects with why the server rejected it, or why the
  // connection ended before it answered.
  request<M extends Method>(method: M, params: Requests[M]['params']): Promise<Requests[M]['result']> {
    if (this.endedBecause !== undefined) return Promise.reject(new Error(this.endedBecause));
    const id = crypto.randomUUID();
    const line = `${JSON.stringify({ id, method, params })}\n`;
    const answer = Promise.withResolvers<unknown>();
    this.unanswered.set(id, { answer, bytes: Buffer.byteLength(line) });
    this.command.stdin.write(line);
    // The server answers each request with the result Requests gives its method.
    return answer.promise as Promise<Requests[M]['result']>;
  }

  // The version of the host server, as it said in hello: such as 1.6.7, empty for one built
  // by hand, or null for one from before servers said.
  version() {
    return this.serverVersion;
  }

  // Whether the host server can update itself (see update in Requests), as it said in hello,
  // which one from before servers could doesn't.
  updatesItself() {
    return this.serverUpdatesItself;
  }

  // Whether error, which a request was rejected with, says that the host server doesn't
  // have the request's method, as one from before the method was added.
  static lacksMethod(error: unknown) {
    return error instanceof Error && HostServerConnection.NO_SUCH_METHOD.test(error.message);
  }

  // Calls listener with each event of a process the connection follows, as it comes.
  onEvent(listener: (event: ProcessEvent) => void) {
    this.eventListeners.add(listener);
  }

  // Calls listener once the connection has ended.
  onClose(listener: () => void) {
    this.closeListeners.add(listener);
  }

  // Whether the connection has ended.
  isClosed() {
    return this.endedBecause !== undefined;
  }

  // How long nothing at all has come from the host server, in ms. While it has requests to
  // answer, they may still be on their way to it, as a message with images is for minutes on
  // a slow network, so the time that would take them isn't counted.
  silentFor() {
    const bytes = [...this.unanswered.values()].reduce((total, request) => total + request.bytes, 0);
    const underWay = Math.floor(bytes / HostServerConnection.SLOW_NETWORK) * 1000;
    return Math.max(0, Date.now() - this.heardAt - underWay);
  }

  // Ends the connection, and the command with it.
  close() {
    this.endWith('The connection to the host server was closed.');
  }

  // Ends the connection because of why, and the command with it. Once the command's output has
  // closed, it's ending by itself, and stays to its end: killed then, ssh exits as it does when
  // it couldn't connect, rather than with its command's exit code, which SshHost reads.
  private endWith(why: string) {
    if (this.endedBecause !== undefined) return;
    this.end(why);
    this.command.kill();
  }

  // The connection has ended, because of why: each request waiting for its answer rejects
  // with why, and those that listen for its end are told, once.
  private end(why: string) {
    if (this.endedBecause !== undefined) return;
    this.endedBecause = why;
    const error = new Error(why);
    for (const { answer } of this.unanswered.values()) answer.reject(error);
    this.unanswered.clear();
    for (const listener of this.closeListeners) listener();
  }

  // Takes in what the server sent (message): an event of a process the connection follows,
  // or the answer to a request.
  private handle(message: Response | EventMessage) {
    if ('method' in message) {
      if (message.method === 'event') for (const listener of this.eventListeners) listener(message.params);
      return;
    }
    // An answer without its request's id is to a line the server couldn't read, which no
    // request of the app's is.
    if (typeof message.id !== 'string') return;
    const waiting = this.unanswered.get(message.id);
    if (!waiting) return;
    this.unanswered.delete(message.id);
    if ('error' in message) waiting.answer.reject(new Error(message.error.message));
    else waiting.answer.resolve(message.result);
  }

  // The last line of text that isn't empty, trimmed, as what a command said last.
  private static lastLine(text: string) {
    return (
      text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .pop() ?? ''
    );
  }
}
