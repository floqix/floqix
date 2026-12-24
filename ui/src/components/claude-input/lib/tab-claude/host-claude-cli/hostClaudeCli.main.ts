// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the claude a chat works with when its session is on a host (see TabClaude in
// tabClaude.main.ts), as a ClaudeCli (claudeCli.main.ts): a process that the host server
// there runs (see host/CLAUDE.md, at the repository's root), through the app's connection
// to the host (HostConnection). It starts claude with args in the folder cwd on the host,
// as the process named name, writes it what the chat writes, and tells the chat what
// claude prints and how it ends, as RealClaudeCli does for the claude on this computer.
//
// The connection drops whenever this computer sleeps or the network goes, and the host
// server keeps claude running meanwhile. So each time the app connects again, it takes
// claude up where it left it: it asks for the events after the last it has (attach), and
// sends again what it wrote that the host hasn't confirmed (see HostInputs), which the
// host server writes once. What's written while the app can't reach the host waits for
// the connection. Once claude has ended, the host server forgets it.
import type { Exit } from '../../../../../../../host/src/interfaces/Exit.ts';
import type { ProcessEvent } from '../../../../../../../host/src/protocol.ts';
import type { HostConnection } from '../../../../../lib/host-connection/hostConnection.main.ts';
import type { HostServerConnection } from '../../../../../lib/hostServerConnection.main.ts';
import type { HostProcess } from '../../../../../lib/interfaces/HostProcess.main.ts';
import { ClaudeCli } from '../../claudeCli.main.ts';
import { HostInputs } from './hostInputs.main.ts';

export class HostClaudeCli extends ClaudeCli implements HostProcess {
  readonly name: string;
  private readonly connection: HostConnection;
  private readonly args: string[];
  private readonly cwd: string;
  private readonly inputs = new HostInputs();
  // The connection the app has to the host, which claude was last started or taken up on.
  private server: HostServerConnection | undefined;
  // Whether the app has asked the host server to start claude, and whether the server has
  // said it has.
  private startAsked = false;
  private started = false;
  // The number of the last of claude's events the app has.
  private lastSeq = 0;
  // Set once claude has ended, or couldn't start, after which nothing is written to it.
  private over = false;

  // Starts claude with args, in the folder cwd on the host connection reaches, as the
  // process named name, as soon as the app can reach the host.
  constructor(connection: HostConnection, name: string, args: string[], cwd: string) {
    super();
    this.connection = connection;
    this.name = name;
    this.args = args;
    this.cwd = cwd;
    connection.run(this);
  }

  write(text: string) {
    if (this.over) return;
    this.inputs.addData(text);
    this.sendInputs();
  }

  // Ends claude's input, which lets it end once it has done what it was told. Before the
  // app has asked the host to start claude, nothing has been written that claude would
  // answer, so it ends without starting.
  end() {
    if (this.over) return;
    if (!this.startAsked) {
      this.endUnstarted();
      return;
    }
    this.inputs.addEnd();
    this.sendInputs();
  }

  // The app has connected to the host (server): the first time, claude starts there, and
  // after a drop, it's taken up where it was.
  connected(server: HostServerConnection) {
    this.server = server;
    this.inputs.newConnection();
    if (this.startAsked) void this.takeUp(server);
    else void this.start(server);
  }

  // One of claude's events, which each connection hands on as it comes. One the app has
  // already, as after a reconnect, is passed over.
  take(event: ProcessEvent) {
    if (event.seq <= this.lastSeq) return;
    this.lastSeq = event.seq;
    if (event.type === 'exit') this.ended(event);
    else if (event.type === 'error') this.emit('error', Object.assign(new Error(event.message), event.code === undefined ? {} : { code: event.code }));
    else this.emit(event.type, event.data);
  }

  // Asks the host server to start claude, and sends it what's been written to it once it
  // has. When the connection drops before the server answers, the next takes it up.
  private async start(server: HostServerConnection) {
    this.startAsked = true;
    try {
      await server.request('start', { process: this.name, args: this.args, cwd: this.cwd });
    } catch (error) {
      if (!server.isClosed()) this.fail(HostClaudeCli.messageOf(error));
      return;
    }
    this.started = true;
    this.sendInputs();
  }

  // Takes claude up on a new connection (server): the events after the last the app has
  // come, and what's been written that the host hasn't taken is sent again. When the host
  // server has no claude by its name, the start asked for never reached it, so it's asked
  // again, unless the server has said it started it.
  private async takeUp(server: HostServerConnection) {
    let state;
    try {
      state = await server.request('attach', { process: this.name, after: this.lastSeq });
    } catch (error) {
      if (server.isClosed()) return;
      if (this.started) this.fail(`claude is no longer on ${this.connection.host.name}: ${HostClaudeCli.messageOf(error)}`);
      else void this.start(server);
      return;
    }
    this.started = true;
    this.inputs.confirm(state.input);
    this.sendInputs();
  }

  // Sends the host server what's been written to claude that it hasn't confirmed and that
  // hasn't gone on this connection yet, once claude has started there. One the host turns
  // down, as claude has ended, which its end says, is let go; one a dropped connection
  // leaves unanswered is sent again on the next.
  private sendInputs() {
    const server = this.server;
    if (!server || !this.started || server.isClosed()) return;
    for (const each of this.inputs.takeUnsent()) {
      const sent =
        'end' in each
          ? server.request('end', { process: this.name, input: each.input })
          : server.request('write', { process: this.name, input: each.input, data: each.data });
      sent.then(
        () => this.inputs.confirm(each.input),
        () => {
          if (!server.isClosed()) this.inputs.confirm(each.input);
        },
      );
    }
  }

  // claude has ended (exit): the chat is told how, and the host server forgets it. A claude
  // whose end the host server didn't see, as its container was killed, or on a Linux host,
  // the server itself, ended with it.
  private ended(exit: Exit) {
    this.over = true;
    this.connection.drop(this);
    if (exit.lost) this.emit('error', new Error(`claude ended as ${this.whatRanIt()} on ${this.connection.host.name} stopped.`));
    // The host server names the signal as Node names it there.
    this.emit('close', exit.code, exit.signal as NodeJS.Signals | null);
    void this.server?.request('forget', { process: this.name }).catch(() => {});
  }

  // What ran claude on the host, by the kind of host it is (see Host).
  private whatRanIt() {
    return this.connection.host.linux ? "Floqix's host server" : "the app's container";
  }

  // claude couldn't start, or the host has no record of it any more (why): the chat is told
  // why, and that it has ended.
  private fail(why: string) {
    this.over = true;
    this.connection.drop(this);
    this.emit('error', new Error(why));
    this.emit('close', null, null);
  }

  // Ends it before claude has started, without starting it. Its end comes after what ended
  // it, as a process's does.
  private endUnstarted() {
    this.over = true;
    this.connection.drop(this);
    setImmediate(() => this.emit('close', null, null));
  }

  private static messageOf(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
}
