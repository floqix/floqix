// Runs in the main process (see the top of main.ts): the app's connection to each host it
// has (HostConnection), by the host's ID, made as the page reads or saves its hosts (see
// SessionStore.onTabs), and closed once the host goes. It answers what the page asks about
// them through window.hosts (see preload.ts): whether the app can reach each one
// (statuses), and trying one now (connect), as Retry does; and it tells the page each time
// a host's status changes ('hosts:status'), for the sidebar and the chats to show (see
// HostStatuses in hostStatuses.ts). A chat on a host runs its claude through its host's
// connection (see HostClaudeCli).
//
// It also has the connection to the app's local backend (local; see LocalBackend), which
// runs the claudes of the chats on the local machine. It's opened the first time one is
// needed, and the page isn't told of it. The backend runs on as the app quits, but for when
// that would keep a version of the app from installing (see quitLocal), and in a hidden
// copy, whose backend stops with it, unless --keep-backend says otherwise.
//
// As the app quits, its processes on hosts end, but for each claude still at work, which
// runs on for the app to take up when it opens again (see HostClaudeRecords): the quit waits
// a moment for the hosts to say so (see quit).
//
// In an app started with --mock-hosts, the hosts are mocks (see MockHosts).
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { app, BrowserWindow } from 'electron';
import type { Host, HostStatus } from '../bridge.ts';
import { UpdateInstaller } from '../app-updates/update-installer/updateInstaller.main.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import { HostConnection } from '../host-connection/hostConnection.main.ts';
import { HostFiles } from '../hostFiles.main.ts';
import { HostLine } from '../hostLine.ts';
import { HostProcessNames } from '../hostProcessNames.main.ts';
import { HostReach } from './hostReach.main.ts';
import { HostServerConnection } from '../hostServerConnection.main.ts';
import { BackendProgram } from '../local-backend/backendProgram.main.ts';
import { LocalBackend } from '../local-backend/localBackend.main.ts';
import { MockHosts } from '../mockHosts.main.ts';
import { SessionStore } from '../sessionStore.main.ts';

// A host as the page saved it, with the line that says how to reach it.
type ReachableHost = Host & { reach: string };

export class HostConnections {
  // How long the app waits, as it quits, for its processes on hosts to end, in ms.
  private static readonly QUIT_MS = 2000;

  // Whether the local backend stops as the app quits, as in a hidden copy, such as the tests'.
  private static readonly STOPS_BACKEND = app.commandLine.hasSwitch('hidden') && !app.commandLine.hasSwitch('keep-backend');

  private static readonly connections = new Map<number, HostConnection>();
  // The local backend, and the connection to it, once a chat has needed it.
  private static localBackend: LocalBackend | undefined;
  private static localConnection: HostConnection | undefined;
  // What to call each time a host's status changes (see onStatus).
  private static readonly statusListeners: ((id: number, status: HostStatus) => void)[] = [];
  // The names of the app's processes on hosts, made the first time they're needed, once
  // the app's data folder is known (see names).
  private static processNames: HostProcessNames | undefined;
  // Set once the app has ended its processes on hosts as it quits (see quit).
  private static quitting = false;

  // Answers the page from the moment main.ts imports this file, and keeps a connection to
  // each host from the moment the page reads its hosts.
  static {
    Bridge.handle('hosts:statuses', () =>
      [...HostConnections.connections].map(([id, connection]): [number, HostStatus] => [id, connection.status()]),
    );
    Bridge.handle('hosts:connect', (_event, id) => {
      HostConnections.connections.get(id)?.connect(true);
    });
    SessionStore.onTabs((tabs) => HostConnections.keep(HostConnections.hostsIn(tabs)));
    app.on('before-quit', (event) => HostConnections.quit(event));
    UpdateInstaller.beforeRestart(() => HostConnections.stopLocal());
  }

  // The connection to the host whose ID is id, while the app has the host, which a chat on
  // it runs its claude through.
  static of(id: number) {
    return HostConnections.connections.get(id);
  }

  // The connection to the app's local backend.
  static local() {
    if (!HostConnections.localConnection) {
      const backend = HostConnections.backend();
      HostConnections.localConnection = new HostConnection(HostConnection.LOCAL_MACHINE, () => backend.open(), HostConnections.names());
      HostConnections.localConnection.connect();
    }
    return HostConnections.localConnection;
  }

  // Calls listener each time the status of a host changes, by the host's ID.
  static onStatus(listener: (id: number, status: HostStatus) => void) {
    HostConnections.statusListeners.push(listener);
  }

  // Keeps a connection to each of hosts that says how it's reached, made the first time
  // and again when that changes, or when Claude runs as another user on a Linux host, which
  // is reached the same way, and closes those to hosts that have gone. A host added before
  // the app kept how to reach it has none, and stays offline.
  private static keep(hosts: ReachableHost[]) {
    const kept = new Set(hosts.map((host) => host.id));
    for (const [id, connection] of HostConnections.connections) {
      if (kept.has(id)) continue;
      HostConnections.connections.delete(id);
      void connection.close();
    }
    for (const host of hosts) {
      const now = HostConnections.connections.get(host.id);
      if (now?.host.reach === host.reach && now.host.linux?.user === host.linux?.user) continue;
      void now?.close();
      HostConnections.connections.set(host.id, HostConnections.connectionTo(host));
    }
  }

  // A connection to host, which tries to reach it at once, and tells the page each time
  // its status changes.
  private static connectionTo(host: ReachableHost) {
    const connection = new HostConnection(host, () => HostConnections.open(host), HostConnections.names());
    connection.onStatus((status) => HostConnections.tell(host.id, status));
    connection.connect();
    return connection;
  }

  // Opens a connection to the host server on host, or a mock of it (see MockHosts).
  private static async open({ reach, linux }: ReachableHost) {
    const kind = linux ? 'ssh-host' : 'container';
    if (MockHosts.ON) return HostServerConnection.open(await MockHosts.command(reach), kind);
    const target = HostLine.read(reach);
    if ('problem' in target) throw new Error(target.problem);
    return HostServerConnection.open(await HostReach.command(target, app.getPath('userData')), kind);
  }

  // The names of the app's processes on hosts.
  private static names() {
    HostConnections.processNames ??= HostProcessNames.inFolder(app.getPath('userData'));
    return HostConnections.processNames;
  }

  // Tells every window, and the main process's listeners, that the status of the host whose
  // ID is id is now status.
  private static tell(id: number, status: HostStatus) {
    for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'hosts:status', id, status);
    for (const listener of HostConnections.statusListeners) listener(id, status);
  }

  // The hosts in what the page saved (tabs) that say how they're reached, each checked, as
  // it comes from the page.
  private static hostsIn(tabs: unknown): ReachableHost[] {
    const hosts = typeof tabs === 'object' && tabs !== null && 'hosts' in tabs ? tabs.hosts : undefined;
    if (!Array.isArray(hosts)) return [];
    return hosts.filter(
      (host): host is ReachableHost =>
        typeof host === 'object' &&
        host !== null &&
        Number.isSafeInteger(host.id) &&
        typeof host.name === 'string' &&
        typeof host.address === 'string' &&
        typeof host.reach === 'string',
    );
  }

  // Ends the app's processes on its hosts as it quits, but for those that outlive it (see
  // the top of this file): the quit
  // waits until each host has said so, or QUIT_MS has passed, then goes on, and the
  // connections close.
  private static quit(event: { preventDefault(): void }) {
    const { localConnection } = HostConnections;
    const installs = UpdateInstaller.pending()?.state === 'ready';
    if (HostConnections.quitting || (HostConnections.connections.size === 0 && !localConnection && !installs)) return;
    HostConnections.quitting = true;
    event.preventDefault();
    const closing = [...HostConnections.connections.values()].map((connection) => connection.quit());
    HostConnections.connections.clear();
    void Promise.all([Promise.race([Promise.allSettled(closing), sleep(HostConnections.QUIT_MS)]), HostConnections.quitLocal(installs)]).then(() => app.quit());
  }

  // Leaves the local backend as the app quits, with the claudes at work there. When a version
  // of the app is ready to install as it quits (installs), which replaces the program the
  // backend runs on, the backend stops first, unless a claude is at work: then the version
  // waits for the next time.
  private static async quitLocal(installs: boolean) {
    const working = HostConnections.localConnection?.hasOutliving() ?? false;
    if (HostConnections.STOPS_BACKEND || (installs && !working)) return HostConnections.stopLocal();
    if (installs) UpdateInstaller.cancel();
    await Promise.race([HostConnections.localConnection?.quit(), sleep(HostConnections.QUIT_MS)]);
  }

  // Stops the local backend, with every claude it runs. A chat that needs it after that, as
  // when a version then doesn't install, starts it again.
  private static async stopLocal() {
    const connection = HostConnections.localConnection;
    HostConnections.localConnection = undefined;
    await connection?.close();
    await HostConnections.backend().stop();
  }

  // The local backend, which keeps its files in the app's data folder and runs from the host
  // folder beside the app's, made the first time it's needed, once the data folder is known.
  private static backend() {
    if (!HostConnections.localBackend) {
      const files = new HostFiles(HostFiles.folderOf(app.getAppPath()));
      const program = BackendProgram.of(process.execPath, files.program(), process.env);
      HostConnections.localBackend = new LocalBackend({
        folder: path.join(app.getPath('userData'), 'backend'),
        program,
        build: `${files.build()} ${program.command} ${process.versions.electron}`,
      });
    }
    return HostConnections.localBackend;
  }
}
