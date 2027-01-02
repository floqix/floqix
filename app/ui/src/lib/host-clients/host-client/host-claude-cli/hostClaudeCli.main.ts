// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a claude on a host, as a ClaudeCli (claudeCli.main.ts): a process that the host
// server there runs (see app/host/CLAUDE.md, at the repository's root), through the app's
// connection to the host (HostConnection). A chat whose session is on a host works with one
// (see TabClaude in tabClaude.main.ts), and so does one on the local machine, whose host
// server the app runs itself (see LocalHostServer), and another signs Claude in on a
// host (see ClaudeSignIn). It starts claude with args in the folder cwd on the host, or in
// the home folder there when there's none, as the process named name, writes it what it's
// given, and tells what claude prints and how it ends. On the local machine, the host server
// is also told which claude to run (claude), as the app finds it. ClaudeInstaller, which
// extends it, has the host server run Claude Code's installer in the same way.
//
// It tells the host server which of what it writes is a message to Claude (sendMessage), which
// the server puts on its event bus, to be dispatched to claude from there (see "How a message
// gets to Claude" in app/host/CLAUDE.md).
//
// With plugin, claude there starts with the app's own plugin too, whose files the app sends
// along, as claude can't reach the local machine's (see AppPlugin). With customizations, it starts with
// skills, plugins and MCP servers of yours too, from copies on the host (see CopiesFolder in
// app/host/src/host-server/copies-folder/), once the app has those there: customizations resolves with
// which ones.
//
// With links, the app also opens the pages claude opens in a browser, as a container has
// none: each comes as an event (link), and the page can redirect that browser back to
// claude, which waits for it on the host, as claude's sign-in does (visit).
//
// The connection drops whenever the local machine sleeps or the network goes, and the host
// server keeps claude running meanwhile. So each time the app connects again, it takes
// claude up where it left it: it asks for the events after the last it has (attach), and
// sends again what it wrote that the host hasn't confirmed (see HostInputs), which the host
// server writes once. What's written while the app can't reach the host waits for the
// connection. Once claude has ended, the host server forgets it.
//
// A claude at work when the app quits runs on too, once told to (setOutlivesApp): what
// progress() says of it is kept, and when the app opens again, HostClaudeCli.takeUp takes
// it up. It tells everything claude has printed since it started, so what the app knew of
// it can be worked out again, then that it has caughtUp with what the app had read, and then
// what claude printed while the app was closed, and goes on.
import type { ClaudeProgram } from '../../../../../../host/src/protocol/interfaces/ClaudeProgram.ts';
import type { CustomizationsToLoad } from '../../../../../../host/src/protocol/interfaces/CustomizationsToLoad.ts';
import type { Exit } from '../../../../../../host/src/protocol/interfaces/Exit.ts';
import type { PageResponse } from '../../../../../../host/src/protocol/interfaces/PageResponse.ts';
import type { StartedProcess } from '../../../../../../host/src/protocol/interfaces/StartedProcess.ts';
import type { ProcessEvent } from '../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import { ClaudeCli } from '../../../claude-cli/claudeCli.main.ts';
import type { HostConnection } from '../host-connection/hostConnection.main.ts';
import type { HostServerConnection } from '../../../hostServerConnection.main.ts';
import type { HostProcess } from '../HostProcess.main.ts';
import type { HostClaudeProgress } from './interfaces/HostClaudeProgress.main.ts';
import { HostInputs } from './hostInputs.main.ts';
import type { FileTexts } from '../../../../../../host/src/protocol/interfaces/FileTexts.ts';
import { ProcessEventHandlers } from './process-event-handlers/processEventHandlers.main.ts';

export class HostClaudeCli extends ClaudeCli implements HostProcess {
  readonly name: string;
  private readonly connection: HostConnection;
  private readonly args: string[];
  private readonly cwd?: string;
  private readonly links: boolean;
  private readonly plugin?: FileTexts;
  private readonly customizations?: () => Promise<CustomizationsToLoad>;
  private readonly claude?: ClaudeProgram;
  private readonly inputs: HostInputs;
  private readonly events = new ProcessEventHandlers(this, (exit) => this.ended(exit));
  // How far the app that ran before had got with claude, when that app started it.
  private readonly left?: HostClaudeProgress;
  // What's written to a claude that the app that ran before started, and whether each is a
  // message to Claude, until the host says which inputs it has, as only then does the app
  // know the sequence number of the next.
  private readonly early: { text: string; message: boolean }[] = [];
  private endsEarly = false;
  // Whether it runs on as the app quits.
  private runsOn = false;
  // The ID of the process claude runs in, on the local machine, while it runs.
  private processId?: number;
  // The connection the app has to the host, which claude was last started or taken up on.
  private server?: HostServerConnection;
  // Whether the app has asked the host server to start claude, and whether the server has
  // said it has.
  private startAsked = false;
  private started = false;
  // Set once the app has asked for claude to stop.
  private stopping = false;
  // The sequence number of the last of claude's events the app has.
  private lastSeq = 0;
  // Set once claude has ended, or couldn't start, after which nothing is written to it.
  private over = false;

  // Starts claude with args, in the folder cwd on the host connection reaches, or in the
  // home folder there, as the process named name, as soon as the app can reach the host;
  // with links, for the app to open the pages it opens in a browser, with the files of the
  // app's own plugin (plugin) and with yours (customizations, which never rejects; see above); and on
  // the local machine, with the claude to run (claude).
  // Given how far the app that ran before had got with it (left), it's running already (see
  // takeUp).
  constructor(
    connection: HostConnection,
    name: string,
    args: string[],
    cwd?: string,
    {
      links = false,
      plugin,
      customizations,
      claude,
      left,
    }: { links?: boolean; plugin?: FileTexts; customizations?: () => Promise<CustomizationsToLoad>; claude?: ClaudeProgram; left?: HostClaudeProgress } = {},
  ) {
    super();
    this.connection = connection;
    this.name = name;
    this.args = args;
    this.cwd = cwd;
    this.links = links;
    this.plugin = plugin;
    this.customizations = customizations;
    this.claude = claude;
    this.left = left;
    this.inputs = new HostInputs(left?.inputs, left?.unconfirmed);
    this.startAsked = left !== undefined;
    connection.run(this);
  }

  // The claude on the host connection reaches that the app left running when it last ran,
  // as far as it had got with it (left; see the top of this file).
  static takeUp(connection: HostConnection, left: HostClaudeProgress) {
    return new HostClaudeCli(connection, left.process, [], undefined, { left });
  }

  // From when claude has started until it has ended.
  override canBeTakenUp() {
    return this.started && !this.over;
  }

  override progress(): HostClaudeProgress {
    return { process: this.name, seq: this.lastSeq, inputs: this.inputs.made(), unconfirmed: this.inputs.unconfirmedInputs() };
  }

  // The host server keeps claude running while the app is closed, but on the local machine,
  // where it ends with the app itself (see LocalHostServer).
  canOutliveApp() {
    return !this.connection.isLocal();
  }

  // Has claude run on as the app quits (outlives), or end with it.
  setOutlivesApp(outlives: boolean) {
    this.runsOn = outlives;
  }

  outlivesApp() {
    return this.runsOn;
  }

  // Leaves claude running as the app quits: nothing more is written to it, and what it does
  // from now on is for the app that takes it up.
  leave() {
    this.over = true;
  }

  write(text: string) {
    this.add(text, false);
  }

  override sendMessage(text: string) {
    this.add(text, true);
  }

  // Adds text to what's written to claude, as a message to Claude or not (message), and sends
  // it to the host server, or as soon as the app can.
  private add(text: string, message: boolean) {
    if (this.over) return;
    if (this.waitsForInputs()) this.early.push({ text, message });
    else this.inputs.addData(text, message);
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
    if (this.waitsForInputs()) this.endsEarly = true;
    else this.inputs.addEnd();
    this.sendInputs();
  }

  // Stops claude, whatever it's doing. While the app can't reach the host, it's stopped as
  // soon as the app connects again.
  override stop() {
    if (this.over) return;
    if (!this.startAsked) {
      this.endUnstarted();
      return;
    }
    this.stopping = true;
    this.kill();
  }

  // Goes to url on the host for the browser on the local machine, which a page that
  // claude opened redirected there, and resolves with claude's response, or rejects with
  // why it couldn't, such as when the app can't reach the host.
  override visit(url: string): Promise<PageResponse> {
    if (!this.server || this.server.isClosed()) return Promise.reject(new Error(`${this.connection.host.name} is offline.`));
    return this.server.request('visit', { process: this.name, url });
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
    if (this.over || event.seq <= this.lastSeq) return;
    this.lastSeq = event.seq;
    this.events.handle(event);
    if (event.seq === this.left?.seq) this.emit('caughtUp');
  }

  // The app tried to reach the host and couldn't (why). A host may be back later, but the
  // host server on the local machine is out of reach only when it can't start, so claude
  // can't either.
  unreached(why: string) {
    if (this.connection.isLocal() && !this.over) this.fail(`Floqix's host server couldn't start on your local machine: ${why}`);
  }

  override pid() {
    return this.over ? undefined : this.processId;
  }

  // Asks the host server to start claude, once the copies it's to load are there, and sends
  // it what's been written to it once it has. When the connection drops before the server is
  // asked, the next asks, and when it does before the server answers, the next takes claude
  // up. A server from before links leaves them out of its answer, so none will come.
  private async start(server: HostServerConnection) {
    // With nothing to wait for, the server is asked at once, so claude starts even when its input
    // ends right away.
    const customizations = this.customizations && (await this.customizations());
    if (this.over || server.isClosed()) return;
    this.startAsked = true;
    let started;
    try {
      started = await this.requestStart(server, customizations);
    } catch (error) {
      if (!server.isClosed()) this.fail(HostClaudeCli.messageOf(error));
      return;
    }
    this.started = true;
    this.processId = started.pid;
    if (this.links && !started.links) this.emit('noLinks');
    this.sendInputs();
  }

  // Sends the request that has the host server (server) start claude, with what it's to load of yours
  // (customizations), and resolves with its answer.
  protected requestStart(server: HostServerConnection, customizations?: CustomizationsToLoad): Promise<StartedProcess> {
    const { name, args, cwd, links, plugin, claude } = this;
    return server.request('start', {
      process: name,
      args,
      ...(cwd === undefined ? {} : { cwd }),
      ...(links ? { links } : {}),
      ...(plugin ? { plugin } : {}),
      ...(customizations ? { customizations } : {}),
      ...(claude ? { claude } : {}),
    });
  }

  // Takes claude up on a new connection (server): the events after the last the app has
  // come, and what's been written that the host hasn't taken is sent again. When the host
  // server has no claude by its name, the start asked for never reached it, so it's asked
  // again, unless the server has said it started it, or the app that ran before had.
  private async takeUp(server: HostServerConnection) {
    let state;
    try {
      state = await server.request('attach', { process: this.name, after: this.lastSeq });
    } catch (error) {
      if (server.isClosed()) return;
      if (this.started || this.left) this.fail(this.whyGone(error));
      else void this.start(server);
      return;
    }
    const first = !this.started;
    this.started = true;
    this.processId = state.pid;
    if (this.stopping) this.kill();
    this.inputs.confirm(state.input);
    if (first) this.addEarly();
    // An app that quit before claude had done anything had nothing of it to catch up with.
    if (first && this.left?.seq === 0) this.emit('caughtUp');
    this.sendInputs();
  }

  // Why the host server has no claude by its name any more, given what it says of it (error).
  // On the local machine it's another server than the one that ran claude, which stopped.
  private whyGone(error: unknown) {
    if (this.connection.isLocal()) return this.whyStopped();
    return `claude is no longer on ${this.connection.host.name}: ${HostClaudeCli.messageOf(error)}`;
  }

  // Whether what's written has to wait until the host says which inputs it has (see early).
  private waitsForInputs() {
    return this.left !== undefined && !this.started;
  }

  // Adds what was written before the host said which inputs it has, after those.
  private addEarly() {
    for (const { text, message } of this.early.splice(0)) this.inputs.addData(text, message);
    if (this.endsEarly) this.inputs.addEnd();
  }

  // Has the host server stop claude, on the connection the app has now. Its end comes as
  // any other does.
  private kill() {
    this.server?.request('kill', { process: this.name }).catch(() => {});
  }

  // Sends the host server what's been written to claude that it hasn't confirmed and that
  // hasn't gone on this connection yet, once claude has started there. One the host turns
  // down, as claude has ended, which its end says, is let go; one a dropped connection
  // leaves unanswered is sent again on the next.
  private sendInputs() {
    const server = this.server;
    if (!server || !this.started || server.isClosed()) return;
    for (const each of this.inputs.takeUnsent()) {
      const sent = HostInputs.isWrite(each)
        ? server.request('write', { process: this.name, input: each.input, data: each.data, message: each.message })
        : server.request('end', { process: this.name, input: each.input });
      sent.then(
        () => this.inputs.confirm(each.input),
        () => {
          if (!server.isClosed()) this.inputs.confirm(each.input);
        },
      );
    }
  }

  // claude has ended (exit): the chat is told how, and the host server forgets it. One that
  // ended as the host server stopped didn't by itself, so the chat is told that instead.
  private ended(exit: Exit) {
    this.over = true;
    this.connection.drop(this);
    if (exit.lost) this.emit('error', new Error(this.whyStopped()));
    // The host server names the signal as Node names it there, and says null for what it hasn't
    // got, which a 1.9.0 server leaves out.
    this.emit('close', exit.code ?? null, exit.signal ? (exit.signal as NodeJS.Signals) : null);
    void this.server?.request('forget', { process: this.name }).catch(() => {});
  }

  // Why claude ended, when what runs it stopped, by the kind of host it's on (see Host).
  private whyStopped() {
    if (this.connection.isLocal()) return "claude exited as Floqix's host server stopped.";
    const { linux, name } = this.connection.host;
    return `claude exited as ${linux ? "Floqix's host server" : "the app's container"} on ${name} stopped.`;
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
