// Runs in the main process (see the top of main.ts): the app's connection to each host it
// has (HostConnection), by the host's ID, made as the page reads or saves its hosts (see
// SessionStore.onTabs), and closed once the host goes. It answers what the page asks about
// them through window.hosts (see preload.ts): whether the app can reach each one
// (statuses), and trying one now (connect), as Retry does, and which version each one's host
// server runs (versions); and it tells the page each time a host's status changes
// ('hosts:status'), for the sidebar and the chats to show (see HostStatuses in
// hostStatuses.ts), and its version each time the app connects to it ('hosts:version', see
// HostVersions in hostVersions.ts). A chat on a host runs its claude through its host's
// connection (see HostClaudeCli).
//
// It also has the connection to the host server on the local machine (local), which runs the
// claudes of the chats there. The app starts that server itself, the first time a chat needs it,
// you have the local machine's health checked, or you open the Performance page's Events tab (see
// LocalHostServer), it ends with the app, and the page isn't told of its status or its version.
//
// Whether a session would work on a host that the app can reach is for HostHealths to say, which
// hears of each connection here (onConnection).
//
// As the app quits, its processes on hosts end, but for each claude still at work, which
// runs on for the app to take up when it opens again (see HostClaudeRecords): the quit waits
// a moment for the hosts to say so (see quit).
//
// In an app started with --mock-hosts, the hosts are mocks (see MockHosts), and in one started
// with --mock-claude, whose chats on the local machine need no host server there, that is one.
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { app, BrowserWindow } from 'electron';
import type { Host, HostStatus, HostVersion } from '../bridge.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import { HostConnection } from '../host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../hostProcessNames.main.ts';
import type { HostReach } from './host-reach/hostReach.main.ts';
import { MockHostReach } from './host-reach/mockHostReach.main.ts';
import { RealHostReach } from './host-reach/realHostReach.main.ts';
import { HostServerConnection } from '../hostServerConnection.main.ts';
import { LocalHostServer } from './localHostServer.main.ts';
import { MockHosts } from '../mockHosts.main.ts';
import { SessionStore } from '../../services/session-store/sessionStore.main.ts';

// A host as the page saved it, with the line that says how to reach it.
type ReachableHost = Host & { reach: string };

export class HostConnections {
  // How long the app waits, as it quits, for its processes on hosts to end, in ms.
  private static readonly QUIT_MS = 2000;

  // Whether the app was started with --mock-claude (see ClaudeStart).
  private static readonly MOCK_CLAUDE = app.commandLine.hasSwitch('mock-claude');

  // How the app joins each host's server: a mock of it in an app started with --mock-hosts.
  private static readonly hostReach: HostReach = MockHosts.ON ? new MockHostReach() : new RealHostReach();

  private static readonly connections = new Map<number, HostConnection>();
  // The connection to the host server on the local machine, once it has been needed, and that
  // server, as last started.
  private static localConnection: HostConnection | undefined;
  private static localServer: LocalHostServer | undefined;
  // What to call each time a host's status changes (see onStatus), and with each connection
  // (see onConnection).
  private static readonly statusListeners: ((id: number, status: HostStatus) => void)[] = [];
  private static readonly connectionListeners: ((connection: HostConnection) => void)[] = [];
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
    Bridge.handle('hosts:versions', () =>
      [...HostConnections.connections].flatMap(([id, connection]): [number, HostVersion][] => {
        const version = connection.version();
        return version === undefined ? [] : [[id, version]];
      }),
    );
    Bridge.handle('hosts:connect', (_event, id) => {
      HostConnections.connections.get(id)?.connect(true);
    });
    SessionStore.onTabs((tabs) => HostConnections.keep(HostConnections.hostsIn(tabs)));
    app.on('before-quit', (event) => HostConnections.quit(event));
  }

  // The connection to the host whose ID is id, while the app has the host, which a chat on
  // it runs its claude through.
  static of(id: number) {
    return HostConnections.connections.get(id);
  }

  // Whether the app has any container or SSH host, not counting the local machine.
  static hasAny() {
    return HostConnections.connections.size > 0;
  }

  // The connection to the host server on the local machine, which is started now, unless it
  // runs already.
  static local() {
    HostConnections.localConnection ??= HostConnections.newConnection(HostConnection.LOCAL_MACHINE, HostConnections.openLocal);
    HostConnections.localConnection.connect();
    return HostConnections.localConnection;
  }

  // The connection to each host that the app has, the local machine's first, whose host server
  // is started now when nothing has needed it yet.
  static all() {
    return [HostConnections.localConnection ?? HostConnections.local(), ...HostConnections.connections.values()];
  }

  // Calls listener each time the status of a host changes, by the host's ID.
  static onStatus(listener: (id: number, status: HostStatus) => void) {
    HostConnections.statusListeners.push(listener);
  }

  // Calls listener with the connection to each host, the local machine too, as the app comes
  // to keep one, before it first tries to connect.
  static onConnection(listener: (connection: HostConnection) => void) {
    HostConnections.connectionListeners.push(listener);
  }

  // Keeps a connection to each of hosts that says how it's reached, which moves with its host
  // when that changes, or when Claude runs as another user on a Linux host, which is reached
  // the same way (see HostConnection.moveTo), and closes those to hosts that have gone. A host
  // added before the app kept how to reach it has none, and stays offline.
  private static keep(hosts: ReachableHost[]) {
    const kept = new Set(hosts.map((host) => host.id));
    for (const [id, connection] of HostConnections.connections) {
      if (kept.has(id)) continue;
      HostConnections.connections.delete(id);
      void connection.close();
    }
    for (const host of hosts) {
      const now = HostConnections.connections.get(host.id);
      if (!now) HostConnections.connections.set(host.id, HostConnections.connectionTo(host));
      else if (now.host.reach !== host.reach || now.host.linux?.user !== host.linux?.user) now.moveTo(host, () => HostConnections.open(host));
    }
  }

  // A connection to host, which tries to reach it at once, and tells the page each time
  // its status changes, and its version each time it connects.
  private static connectionTo(host: ReachableHost) {
    const connection = HostConnections.newConnection(host, () => HostConnections.open(host));
    connection.onStatus((status) => {
      if (status === 'connected') HostConnections.tellVersion(host.id, connection.version() ?? null);
      HostConnections.tell(host.id, status);
    });
    connection.connect();
    return connection;
  }

  // A connection to host, which open makes, that the main process's listeners are told of.
  private static newConnection(host: Host, open: () => Promise<HostServerConnection>) {
    const connection = new HostConnection(host, open, HostConnections.names());
    for (const listener of HostConnections.connectionListeners) listener(connection);
    return connection;
  }

  // Opens a connection to the host server on host.
  private static async open({ reach, linux }: ReachableHost) {
    const command = await HostConnections.hostReach.command(reach, app.getPath('userData'));
    return HostServerConnection.open(command, linux ? 'ssh-host' : 'container');
  }

  // Starts the host server on the local machine, from the host folder, which is beside the
  // app's both in the repository and in an installed copy, with a folder for its data in the
  // app's own data folder, or a mock of it (see the top of this file), and opens a connection
  // to it.
  private static async openLocal() {
    if (HostConnections.MOCK_CLAUDE) return HostServerConnection.open(MockHosts.localMachine(), 'local-machine');
    const main = path.join(app.getAppPath(), '..', 'host', 'src', 'main.ts');
    HostConnections.localServer = await LocalHostServer.start(main, path.join(app.getPath('userData'), 'host-server'));
    return HostServerConnection.open(HostConnections.localServer, 'local-machine');
  }

  // Ends the claudes on the local machine, and the host server there, and resolves once it
  // has ended.
  private static async quitLocal() {
    await HostConnections.localConnection?.quit();
    await HostConnections.localServer?.ended;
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

  // Tells every window the version of the host server on the host whose ID is id.
  private static tellVersion(id: number, version: HostVersion) {
    for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'hosts:version', id, version);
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
  // the top of this file): the quit waits until each host has said so, and the host server on
  // the local machine has ended, or QUIT_MS has passed, then goes on, and the connections
  // close.
  private static quit(event: { preventDefault(): void }) {
    if (HostConnections.quitting || (HostConnections.connections.size === 0 && !HostConnections.localConnection)) return;
    HostConnections.quitting = true;
    event.preventDefault();
    const closing = [...HostConnections.connections.values()].map((connection) => connection.quit());
    HostConnections.connections.clear();
    void Promise.race([Promise.allSettled([...closing, HostConnections.quitLocal()]), sleep(HostConnections.QUIT_MS)]).then(() => app.quit());
  }
}
