// Runs in the main process (see the top of main.ts): the app's client of each host it has, by
// the host's ID (of), which everything the app does there goes through (see HostClient). It's
// the only class that the rest of the app uses to get to a host: what's under a client, such as
// the connection to its host, is behind it, in this folder.
//
// Each client's connection (HostConnection) is made as the page reads or saves its hosts (see
// SessionStore.onTabs), and closed once the host goes. This answers what the page asks about
// them through window.hosts (see preload.ts): whether the app can reach each one
// (statuses), and trying one now (connect), as Retry does, and which version each one's host
// server runs, and whether it can update itself (versions); and it tells the page each time a
// host's status changes ('hosts:status'), for the sidebar and the chats to show (see
// HostStatuses in hostStatuses.ts), and its version each time the app connects to it
// ('hosts:version', see HostVersions in hostVersions.ts).
//
// It also has the client of the local machine (local), whose host server runs the claudes of
// the chats there. The app starts that server itself, the first time a chat needs it, you have
// the local machine's health checked, or you open the Performance page's Events tab (see
// LocalHostServer), it ends with the app, and the page isn't told of its status or its version.
//
// Whether a session would work on a host that the app can reach is for HostHealths to say, which
// hears of each client here (onClient).
//
// As the app quits, its processes on hosts end, but for each claude still at work, which
// runs on for the app to take up when it opens again (see HostClaudeRecords): the quit waits
// a moment for the hosts to say so (see quit).
//
// In an app started with --mock-hosts, the hosts are mocks (see MockHosts), and in one started
// with --mock-claude, whose chats on the local machine need no host server there, that is one.
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';
import type { Host, HostServerVersion } from '../bridge.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import { HostClient } from './host-client/hostClient.main.ts';
import { HostConnection } from './host-client/host-connection/hostConnection.main.ts';
import { HostProcessNames } from './host-client/hostProcessNames.main.ts';
import { NoTarget } from '../host-target/noTarget.ts';
import { SshTarget } from '../host-target/sshTarget.ts';
import { HostLine } from '../hostLine.ts';
import { HostServerConnection } from '../hostServerConnection.main.ts';
import { LocalHostServer } from './localHostServer.main.ts';
import { MockLocalContainer } from '../local-container/mockLocalContainer.main.ts';
import { RealLocalContainer } from '../local-container/real-local-container/realLocalContainer.main.ts';
import { MockHosts } from '../mock-hosts/mockHosts.main.ts';
import { SessionStore } from '../../services/session-store/sessionStore.main.ts';
import { MockSshClient } from '../ssh-client/mockSshClient.main.ts';
import { RealSshClient } from '../ssh-client/real-ssh-client/realSshClient.main.ts';

// A host as the page saved it, with the line that says how to reach it.
type ReachableHost = Host & { reach: string };

// A host the app has: its client, for the rest of the app, and the connection under it, which
// only this makes, moves and closes.
type KeptHost = { client: HostClient; connection: HostConnection };

export class HostClients {
  // The local machine's ID among the hosts, which the page has none for.
  static readonly LOCAL_ID = HostConnection.LOCAL_MACHINE.id;

  // How long the app waits, as it quits, for its processes on hosts to end, in ms.
  private static readonly QUIT_MS = 2000;

  // Whether the app was started with --mock-claude (see ClaudeStarter).
  private static readonly MOCK_CLAUDE = app.commandLine.hasSwitch('mock-claude');

  private static readonly hosts = new Map<number, KeptHost>();
  // The local machine, once its host server has been needed, and that server, as last started.
  private static localHost?: KeptHost;
  private static localServer?: LocalHostServer;
  // What to call with each client (see onClient).
  private static readonly clientListeners: ((client: HostClient) => void)[] = [];
  // The names of the app's processes on hosts, made the first time they're needed, once
  // the app's data folder is known (see names).
  private static processNames?: HostProcessNames;
  // Set once the app has ended its processes on hosts as it quits (see quit).
  private static quitting = false;

  // Answers the page from the moment main.ts imports this file, and keeps a connection to
  // each host from the moment the page reads its hosts.
  static {
    Bridge.handle('hosts:statuses', () =>
      [...HostClients.hosts].map(([id, { connection }]): [number, string] => [id, connection.status()]),
    );
    Bridge.handle('hosts:versions', () =>
      [...HostClients.hosts].flatMap(([id, { connection }]): [number, HostServerVersion][] => {
        const version = connection.version();
        return version === undefined ? [] : [[id, version]];
      }),
    );
    Bridge.handle('hosts:connect', (_event, id) => {
      HostClients.hosts.get(id)?.connection.connect(true);
    });
    SessionStore.onTabs((tabs) => HostClients.keep(HostClients.hostsIn(tabs)));
    app.on('before-quit', (event) => HostClients.quit(event));
  }

  // The client of the host whose ID is id, the same one for as long as the app has the host.
  static of(id: number) {
    return HostClients.hosts.get(id)?.client;
  }

  // Whether the app has any container or SSH host, not counting the local machine.
  static hasAny() {
    return HostClients.hosts.size > 0;
  }

  // The client of the local machine, whose host server is started now, unless it runs already.
  static local() {
    HostClients.localHost ??= HostClients.newHost(HostConnection.LOCAL_MACHINE, HostClients.openLocal);
    HostClients.localHost.connection.connect();
    return HostClients.localHost.client;
  }

  // The client of each host that the app has, the local machine's first, whose host server is
  // started now when nothing has needed it yet.
  static all() {
    const local = HostClients.localHost?.client ?? HostClients.local();
    return [local, ...[...HostClients.hosts.values()].map(({ client }) => client)];
  }

  // Calls listener with the client of each host, the local machine too, as the app comes to
  // have it, before it first tries to connect.
  static onClient(listener: (client: HostClient) => void) {
    HostClients.clientListeners.push(listener);
  }

  // Keeps a connection to each of hosts that says how it's reached, which moves with its host
  // when that changes, or when Claude runs as another user on a Linux host, which is reached
  // the same way (see HostConnection.moveTo), and closes those to hosts that have gone. A host
  // added before the app kept how to reach it has none, and stays offline.
  private static keep(hosts: ReachableHost[]) {
    const kept = new Set(hosts.map((host) => host.id));
    for (const [id, { connection }] of HostClients.hosts) {
      if (kept.has(id)) continue;
      HostClients.hosts.delete(id);
      void connection.close();
    }
    for (const host of hosts) {
      const now = HostClients.hosts.get(host.id)?.connection;
      if (!now) HostClients.hosts.set(host.id, HostClients.connected(host));
      else if (now.host.reach !== host.reach || now.host.linux?.user !== host.linux?.user) now.moveTo(host, () => HostClients.open(host));
    }
  }

  // host, with a connection that tries to reach it at once, and tells the page each time
  // its status changes, and its version each time it connects.
  private static connected(host: ReachableHost) {
    const made = HostClients.newHost(host, () => HostClients.open(host));
    const { connection } = made;
    connection.onStatus((status) => {
      if (status === 'connected') Bridge.sendToAll('hosts:version', host.id, connection.version() ?? { updatesItself: false });
      Bridge.sendToAll('hosts:status', host.id, status);
    });
    connection.connect();
    return made;
  }

  // host, with a connection that open makes, and the client over it, which the main process's
  // listeners are told of.
  private static newHost(host: Host, open: () => Promise<HostServerConnection>): KeptHost {
    const connection = new HostConnection(host, open, HostClients.names());
    const client = new HostClient(connection);
    for (const listener of HostClients.clientListeners) listener(client);
    return { client, connection };
  }

  // Opens a connection to the host server on host: through Docker in the app's container on the
  // local machine, and over SSH anywhere else, as the line that says how to reach it tells
  // (see HostLine). This is the one place that tells the two apart.
  private static async open({ reach, linux }: ReachableHost) {
    const target = HostLine.read(reach);
    if (target instanceof NoTarget) throw new Error(target.problem);
    const command = await (target instanceof SshTarget ? HostClients.sshClient().connect(target) : HostClients.localContainer().connect());
    return HostServerConnection.open(command, linux ? 'ssh-host' : 'container');
  }

  // The app's container on the local machine, or a mock of it in an app started with
  // --mock-hosts.
  private static localContainer() {
    return MockHosts.ON ? new MockLocalContainer() : new RealLocalContainer();
  }

  // The app's SSH client, or a mock of it in an app started with --mock-hosts.
  private static sshClient() {
    return MockHosts.ON ? new MockSshClient() : new RealSshClient(app.getPath('userData'));
  }

  // Starts the host server on the local machine, from the host folder, which is beside the
  // app's both in the repository and in an installed copy, with a folder for its data in the
  // app's own data folder, or a mock of it (see the top of this file), and opens a connection
  // to it.
  private static async openLocal() {
    if (HostClients.MOCK_CLAUDE) return HostServerConnection.open(MockHosts.localMachine(), 'local-machine');
    const main = path.join(app.getAppPath(), '..', 'host', 'src', 'main.ts');
    HostClients.localServer = await LocalHostServer.start(main, path.join(app.getPath('userData'), 'host-server'));
    return HostServerConnection.open(HostClients.localServer, 'local-machine');
  }

  // Ends the claudes on the local machine, and the host server there, and resolves once it
  // has ended.
  private static async quitLocal() {
    await HostClients.localHost?.connection.quit();
    await HostClients.localServer?.ended;
  }

  // The names of the app's processes on hosts.
  private static names() {
    HostClients.processNames ??= HostProcessNames.inFolder(app.getPath('userData'));
    return HostClients.processNames;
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
    if (HostClients.quitting || (HostClients.hosts.size === 0 && !HostClients.localHost)) return;
    HostClients.quitting = true;
    event.preventDefault();
    const closing = [...HostClients.hosts.values()].map(({ connection }) => connection.quit());
    HostClients.hosts.clear();
    void Promise.race([Promise.allSettled([...closing, HostClients.quitLocal()]), sleep(HostClients.QUIT_MS)]).then(() => app.quit());
  }
}
