// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's connection to the host server on a host (see HostServerConnection),
// kept for as long as the app has the host (see HostClients). When it drops, as
// whenever the local machine sleeps or the network goes, or an attempt to reach the host
// fails, it tries again by itself, after a wait that grows while the host doesn't answer
// (see ReconnectDelay), and at once when you ask (connect), as Retry does.
//
// It says whether the app can reach the host (status), since when it can't (offlineSince),
// and why (whyOffline), and what its host server said as the app last connected: which version
// it runs (version), whether it can update itself (updatesItself), and whether it keeps copies of
// your skills and plugins (keepsCopies), and loads those in a project (loadsCopies). It asks the host
// server for what the app needs there, such as a fork's worktree (request), and runs the app's
// processes there (run): each is told of every
// connection made (HostProcess.connected), to start its process the first time or take it up
// again after a drop, and handed its events as they come (HostProcess.take). The host server
// keeps a process running while the app is away, even once the app has quit when the process
// outlives it (see quit). Each time it connects, it ends those of this copy of the app's there
// that nothing here runs any more, such as one left when the app last quit while the host
// couldn't be reached (see sweep).
import type { Requests } from '../../../../../../host/src/protocol/interfaces/Requests.ts';
import type { Method } from '../../../../../../host/src/protocol/protocol.ts';
import type { Host, HostServerVersion } from '../../../bridge.ts';
import type { HostProcessNames } from '../../hostProcessNames.main.ts';
import type { HostServerConnection } from '../../../hostServerConnection.main.ts';
import { LocalMachine } from '../../../localMachine.ts';
import type { HostProcess } from '../HostProcess.main.ts';
import { ReconnectDelay } from './reconnectDelay.main.ts';

export class HostConnection {
  // The local machine, as the host of the host server that the app runs there (see
  // LocalHostServer), which the page has none for.
  static readonly LOCAL_MACHINE: Host = { id: LocalMachine.ID, name: 'your local machine', address: 'localhost' };

  // The host, and what opens a connection to its server, or rejects with what kept it from
  // opening, until the host moves (see moveTo).
  private now: Host;
  private open: () => Promise<HostServerConnection>;
  private readonly names: HostProcessNames;
  private readonly delay = new ReconnectDelay();
  // The processes the app runs on the host, by their names there.
  private readonly processes = new Map<string, HostProcess>();
  private readonly statusListeners = new Set<(status: string) => void>();
  private readonly unreachedListeners = new Set<() => void>();
  // The connection, while the app has one.
  private server?: HostServerConnection;
  // Whether an attempt to reach the host is under way, and whether you asked for it.
  private trying = false;
  private asked = false;
  // The last attempt, which resolves once it has ended, however it did.
  private attempt?: Promise<void>;
  // The next attempt, while one waits its time.
  private retry?: NodeJS.Timeout;
  // Set once the app no longer has the host (see close).
  private closed = false;
  // The status last told (see onStatus).
  private told = 'offline';
  // When the connection last dropped, until the app has another (see offlineSince).
  private droppedAt?: number;
  // Why the last attempt to reach the host failed, until the app connects (see whyOffline).
  private failure?: string;
  // What the host server said of itself as the app last connected, until it has.
  private said?: HostServerVersion;

  // The connection to host, which open makes, with names for the app's processes there.
  // It's offline until it has tried (see connect).
  constructor(host: Host, open: () => Promise<HostServerConnection>, names: HostProcessNames) {
    this.now = host;
    this.open = open;
    this.names = names;
  }

  // The host, as the page keeps it (see Host).
  get host() {
    return this.now;
  }

  // Whether the app can reach the host: connected while it can; connecting while it tries
  // because you asked; and offline otherwise, while it tries by itself too, so a host that
  // doesn't answer doesn't keep showing an attempt.
  status(): string {
    if (this.server) return 'connected';
    return this.trying && this.asked ? 'connecting' : 'offline';
  }

  // Since when the app can't reach the host: when its connection to it dropped, or the host
  // moved, as a Date.now() time. It's undefined while the app has a connection, and until it
  // has had one.
  offlineSince() {
    return this.droppedAt;
  }

  // Why the app couldn't reach the host the last time it tried, in the words of what kept it
  // from doing so, such as ssh's. It's undefined while the app has a connection, and until an
  // attempt has failed.
  whyOffline() {
    return this.failure;
  }

  // The version of the host's host server, and what it can do that one from before can't, as it
  // said as the app last connected to it, which stays while the app can't reach it, or undefined
  // until the app has connected.
  version() {
    return this.said;
  }

  // Whether the host's host server can update itself, as it said as the app last connected to
  // it (see HostServerConnection.updatesItself).
  updatesItself() {
    return this.said?.updatesItself ?? false;
  }

  // Whether the host's host server keeps copies of your skills and plugins (see HostClient.writeCopy),
  // as it said as the app last connected to it, or undefined until the app has connected.
  keepsCopies() {
    return this.said && (this.said.keepsCopies ?? false);
  }

  // Whether the claudes that the host's host server starts load the copies in their project's
  // .floqix folder, as it said as the app last connected to it.
  loadsCopies() {
    return this.said?.loadsCopies ?? false;
  }

  // How long nothing has come from the host, in ms, though the app has a connection to it
  // (see HostServerConnection.silentFor), or 0 while the app has none.
  silentFor() {
    return this.server?.silentFor() ?? 0;
  }

  // Whether it's to the host server on the local machine.
  isLocal() {
    return this.host === HostConnection.LOCAL_MACHINE;
  }

  // Calls listener with the status each time it changes.
  onStatus(listener: (status: string) => void) {
    this.statusListeners.add(listener);
  }

  // Calls listener each time an attempt to reach the host has failed (see whyOffline).
  onUnreached(listener: () => void) {
    this.unreachedListeners.add(listener);
  }

  // Tries to reach the host now, unless the app has a connection to it, or an attempt is
  // under way already. One you ask for (asked), as with Retry, shows as connecting until
  // it ends, and so does one under way when you ask.
  connect(asked = false) {
    if (this.closed || this.server) return;
    if (asked) this.asked = true;
    if (!this.trying) this.attempt = this.tryToConnect();
    this.tellStatus();
  }

  // Tries to reach the host now, as you asked for it (see connect), and resolves once the attempt
  // has ended, whether or not it got there, or at once while the app has a connection to it.
  async tryNow() {
    this.connect(true);
    await this.attempt;
  }

  // The app reaches the host another way from now on (host), through the connections that
  // open makes, as when it has another address, or was set up again. It lets go of the
  // connection it has and connects there at once, as you asked for it. Its processes there
  // are kept, and each is taken up where it was, or finds that it has ended, as when the
  // host's container was recreated.
  moveTo(host: Host, open: () => Promise<HostServerConnection>) {
    const { server } = this;
    this.now = host;
    this.open = open;
    this.server = undefined;
    this.failure = undefined;
    if (server) this.droppedAt = Date.now();
    this.trying = false;
    server?.close();
    this.connect(true);
  }

  // Ends the connection the app has to the host, as when nothing comes through it any more,
  // and has the app try to make another, as after any drop.
  reconnect() {
    this.server?.close();
  }

  // Resolves once the app has a connection to the host: now, or as the next one is made.
  untilConnected() {
    return new Promise<void>((resolve) => {
      if (this.server) return resolve();
      const listener = (status: string) => {
        if (status !== 'connected') return;
        this.statusListeners.delete(listener);
        resolve();
      };
      this.statusListeners.add(listener);
    });
  }

  // Resolves once the app has a connection to the host, now or as the next one is made, or
  // once ms have gone by without one, whichever comes first.
  untilConnectedWithin(ms: number) {
    return new Promise<void>((resolve) => {
      if (this.server) return resolve();
      const done = () => {
        clearTimeout(timer);
        this.statusListeners.delete(listener);
        resolve();
      };
      const listener = (status: string) => {
        if (status === 'connected') done();
      };
      const timer = setTimeout(done, ms);
      this.statusListeners.add(listener);
    });
  }

  // Sends the host server a request (see HostServerConnection.request), and resolves with
  // its answer, or rejects with why it has none, such as that the host is offline, while
  // the app has no connection to it.
  request<M extends Method>(method: M, params: Requests[M]['params']): Promise<Requests[M]['result']> {
    if (!this.server) return Promise.reject(new Error(`${this.host.name} is offline.`));
    return this.server.request(method, params);
  }

  // A name for a new process of the app's on the host, which says what it's for (see
  // HostProcessNames.newName).
  newProcessName(purpose: string) {
    return this.names.newName(purpose);
  }

  // Runs process on the host: it's told of the connection now, if the app has one, and of
  // each made from now on, and handed its events, until it's dropped.
  run(process: HostProcess) {
    this.processes.set(process.name, process);
    if (this.server) process.connected(this.server);
  }

  // Stops telling process of connections and handing it its events, as once it has ended.
  drop(process: HostProcess) {
    if (this.processes.get(process.name) === process) this.processes.delete(process.name);
  }

  // The app no longer has the host, as when it's removed: the app's processes there end, and then the connection, and the app tries no more. Resolves
  // once the host server has answered, or the connection has dropped. A process the server
  // couldn't be told of, as while the app can't reach the host, is ended by the next copy
  // of the app that connects there (see sweep).
  async close() {
    await this.endProcesses([...this.processes.keys()]);
  }

  // The app quits: as close does, but the processes that outlive the app run on (see
  // HostProcess.outlivesApp), for the app to take up when it opens again.
  async quit() {
    await this.endProcesses([...this.processes.values()].filter((process) => !process.outlivesApp()).map((process) => process.name));
  }

  // Ends the app's processes named names, and then the connection (see close).
  private async endProcesses(names: string[]) {
    if (this.closed) return;
    this.closed = true;
    clearTimeout(this.retry);
    const server = this.server;
    if (server) await Promise.allSettled(names.map((name) => server.request('kill', { process: name })));
    this.processes.clear();
    this.server = undefined;
    server?.close();
  }

  // Tries to reach the host, and takes up the connection made, or else tries again later. An
  // attempt still under way as the host moves (see moveTo) comes to nothing.
  private async tryToConnect() {
    const { open } = this;
    this.trying = true;
    clearTimeout(this.retry);
    try {
      const server = await open();
      if (this.closed || open !== this.open) server.close();
      else this.connected(server);
    } catch (error) {
      if (open === this.open) this.unreached(error instanceof Error ? error.message : String(error));
    } finally {
      if (open === this.open) {
        this.trying = false;
        this.asked = false;
        this.tellStatus();
      }
    }
  }

  // The app couldn't reach the host (why): each process is told so, and the app tries again
  // later. An attempt you asked for says why in the app's log.
  private unreached(why: string) {
    if (this.asked) console.error(`Couldn't reach ${this.host.name}: ${why}`);
    this.failure = why;
    for (const listener of this.unreachedListeners) listener();
    for (const process of [...this.processes.values()]) process.unreached?.(why);
    this.retryLater();
  }

  // Takes up a connection just made (server): each process is told of it, and handed its
  // events, and the app's processes there that nothing runs any more end (see sweep).
  private connected(server: HostServerConnection) {
    this.server = server;
    this.failure = undefined;
    this.droppedAt = undefined;
    this.said = server.said();
    this.delay.reset();
    server.onEvent((event) => this.processes.get(event.process)?.take(event));
    server.onClose(() => this.dropped(server));
    for (const process of this.processes.values()) process.connected(server);
    void this.sweep(server);
  }

  // The connection (server) has dropped: the app tries again later.
  private dropped(server: HostServerConnection) {
    if (this.server !== server) return;
    this.server = undefined;
    this.droppedAt = Date.now();
    this.tellStatus();
    this.retryLater();
  }

  // Has the app try to reach the host again, after the wait the attempts so far call for.
  private retryLater() {
    if (this.closed) return;
    clearTimeout(this.retry);
    this.retry = setTimeout(() => this.connect(), this.delay.next());
  }

  // Ends the processes of this copy of the app's on the host (see HostProcessNames) that
  // nothing here runs any more, such as those left when the app last quit while the host
  // couldn't be reached, and forgets those that have ended, as the host server keeps every
  // process's events until it's told to forget it. One that can't be ended or forgotten
  // now, as when it ends meanwhile, is left for the next connection.
  private async sweep(server: HostServerConnection) {
    let listed;
    try {
      listed = await server.request('list', {});
    } catch {
      return;
    }
    for (const each of listed.processes) {
      if (!this.names.isOwn(each.process) || this.processes.has(each.process)) continue;
      const request = each.running ? server.request('kill', { process: each.process }) : server.request('forget', { process: each.process });
      request.catch(() => {});
    }
  }

  // Tells those listening the status, when it has changed since they were last told.
  private tellStatus() {
    const now = this.status();
    if (now === this.told) return;
    this.told = now;
    for (const listener of this.statusListeners) listener(now);
  }
}
