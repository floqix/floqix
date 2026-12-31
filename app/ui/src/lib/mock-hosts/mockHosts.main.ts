// Runs in the main process (see the top of main.ts): mocks of hosts, in an app started with
// --mock-hosts, which reaches no real one, as few machines can show what comes once a host
// is reached. A mock claude (--mock-claude) works in their chats (see ClaudeInput.main.ts).
// A host that has been set up since the app started, by Add a container, Add a host or
// Reconnect (reached), connects to a mock of its host server (MockHostServer) after a moment,
// as a host that answers would, where Claude Code isn't installed yet, nor Claude signed in,
// as on a new one. Any other stays offline, as a host that doesn't answer would.
// One at an address from 198.51.100.1 to 198.51.100.254, which RFC 5737 keeps for examples,
// can't be set up (fails), to see what the dialog says then. One whose hostname has the name of
// one of the VARIANTS in it, such as nightly-full-disk, is that one, to see what the Hosts page
// says of it.
// Each runs the latest version of the host server (LATEST_VERSION), unless the app was
// started with --mock-host-version=<version>, such as 1.6.3, which each runs until it's
// updated: the app recreates the container on the local machine, and a remote host updates
// itself, from version 1.6.5 on, as a real one does from the first version that could.
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';
import { SshTarget } from '../host-target/sshTarget.ts';
import { HostLine } from '../hostLine.ts';
import type { InstallStage } from '../install-stage/installStage.ts';
import { InstallStages } from '../install-stage/installStages.ts';
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import type { MockHost } from './mock-host-server/interfaces/MockHost.main.ts';
import { MockAccount } from './mock-host-server/mockAccount.main.ts';
import { MockFloqixFolders } from './mock-host-server/mockFloqixFolders.main.ts';
import { MockHostServer } from './mock-host-server/mockHostServer.main.ts';
import { MockEvents } from './mockEvents.main.ts';
import { OutsideEvents } from './outside-event/outsideEvents.main.ts';
import { VersionNumbers } from '../versionNumbers.ts';

export class MockHosts {
  // Whether the app was started with --mock-hosts.
  static readonly ON = app.commandLine.hasSwitch('mock-hosts');

  // The latest version of the host server, as the website would say it (see
  // LatestHostVersion), and the one each mock host runs until it's updated.
  static readonly LATEST_VERSION = '1.6.7';
  private static readonly STARTING_VERSION = app.commandLine.getSwitchValue('mock-host-version') || MockHosts.LATEST_VERSION;

  // The first version of the host server that can update itself.
  private static readonly FIRST_TO_UPDATE_ITSELF = '1.6.5';

  // How long an attempt to reach a mock host takes, in ms, about as long as reaching a
  // host over SSH does, long enough for Retry to show it trying; and how long its claude
  // takes to say something, about as long as one does in a container.
  private static readonly CONNECT_MS = 1200;
  private static readonly PACE_MS = 400;

  // What happens as each stage of Claude Code's installer is done, and how long the stage
  // takes, in ms, a good deal less than the real one's, which downloads Claude Code.
  private static readonly INSTALL = [
    { stage: InstallStages.INSTALLER, event: OutsideEvents.INSTALLER_DOWNLOADED, ms: 600 },
    { stage: InstallStages.CLAUDE_CODE, event: OutsideEvents.CLAUDE_CODE_DOWNLOADED, ms: 2600 },
    { stage: InstallStages.SET_UP, event: OutsideEvents.CLAUDE_CODE_SET_UP, ms: 800 },
  ] as const;

  // How long a host server takes to install its latest version, and then until it restarts,
  // in ms.
  private static readonly UPDATE_MS = 2000;
  private static readonly RESTART_MS = 500;

  // The mock hosts that have something wrong with them, or an older host server, by the name
  // that each has in its hostname: one from before the health checks, from before it said what
  // each of them found, or from before it could keep a project's .floqix folder. Where claude
  // crashes, Claude Code is installed already.
  private static readonly VARIANTS = new Map<string, Partial<MockHost>>([
    ['full-disk', { problem: 'low-space' }],
    ['low-memory', { problem: 'low-memory' }],
    ['hanging', { problem: 'not-exiting' }],
    ['no-internet', { noInternet: true }],
    ['crashing-claude', { install: undefined, crashing: true }],
    ['before-checks', { healthReport: 'none' }],
    ['before-results', { healthReport: 'only-failed' }],
    ['before-copies', { withoutCopies: true }],
  ]);

  // The mock hosts reached since the app started, by the line that says how to reach each,
  // trimmed, as the app keeps it.
  private static readonly hosts = new Map<string, MockHost>();
  // The connections to each mock host's host server, by its line, which updating it ends.
  private static readonly servers = new Map<string, Set<MockHostServer>>();
  // The lines of the mock hosts whose host server has gone to start again, which answers once it
  // has (see RestartedEvent).
  private static readonly restarting = new Set<string>();

  // Whether the host line says how to reach has been set up since the app started.
  static has(line: string) {
    return MockHosts.hosts.has(line.trim());
  }

  // The host line says how to reach has just been set up, so it answers from now on, unless it
  // did before. It comes without Claude Code, whose install a test can hold back, or have
  // fail, at each of its stages (see MockEvents), as it can the update of its host server.
  static reached(line: string) {
    if (MockHosts.has(line)) return;
    const install = (stage: InstallStage) => MockHosts.installStage(stage);
    const variants = [...MockHosts.VARIANTS].filter(([name]) => line.includes(name));
    const update = VersionNumbers.isNewer(MockHosts.FIRST_TO_UPDATE_ITSELF, MockHosts.STARTING_VERSION) ? undefined : () => MockHosts.installUpdate(line);
    const host: MockHost = { account: new MockAccount(), paceMs: MockHosts.PACE_MS, install, version: MockHosts.STARTING_VERSION, update, floqixFolders: new MockFloqixFolders() };
    MockHosts.hosts.set(line.trim(), Object.assign(host, ...variants.map(([, variant]) => variant)));
  }

  // The host line says how to reach has been updated, by recreating its container or by its
  // host server itself, so it runs the latest version from now on, which says all that its
  // health checks found and keeps the projects' .floqix folders, and its connections end, as
  // either ends them, for the app to connect again.
  static updated(line: string) {
    const host = MockHosts.hosts.get(line.trim());
    if (host) Object.assign(host, { version: MockHosts.LATEST_VERSION, healthReport: undefined, withoutCopies: undefined });
    for (const server of MockHosts.servers.get(line.trim()) ?? []) server.kill();
    MockHosts.servers.delete(line.trim());
  }

  // Goes through stage of Claude Code's installer, as a test may hold it back or have it fail
  // (see MockEvents), for as long as it takes there.
  private static async installStage(stage: InstallStage) {
    const install = MockHosts.INSTALL.find((each) => each.stage === stage);
    if (install !== undefined) await MockEvents.happens(install.event, install.ms);
  }

  // Installs the latest version on the host line says how to reach, and gives it, after which
  // the host server there restarts as that, as a real one does once it has answered.
  private static async installUpdate(line: string) {
    await MockEvents.happens(OutsideEvents.UPDATED, MockHosts.UPDATE_MS);
    setTimeout(() => {
      MockHosts.restarting.add(line.trim());
      MockHosts.updated(line);
    }, MockHosts.RESTART_MS);
    return MockHosts.LATEST_VERSION;
  }

  // Whether Claude Code is installed on the host line says how to reach.
  static hasClaudeCode(line: string) {
    return MockHosts.hosts.get(line.trim())?.install === undefined;
  }

  // Whether setting up the host at address fails.
  static fails(address: string) {
    return address.startsWith('198.51.100.');
  }

  // Claude's sign-in on the host line says how to reach, or none on one that hasn't been set
  // up.
  static accountOf(line: string) {
    return MockHosts.hosts.get(line.trim())?.account ?? new MockAccount();
  }

  // A mock of the host server on the local machine, in an app started with --mock-claude,
  // whose chats there need none (see HostClients): Claude Code is installed there, and
  // Claude signed in, as where the app is in use.
  static localMachine(): ConnectCommand {
    const account = new MockAccount();
    account.signIn();
    return new MockHostServer({ account, local: true });
  }

  // What joins the app to the mock host server of the host line says how to reach, in place
  // of docker or ssh, after a moment, when it has been set up since the app started, or else
  // a rejection, as for a host that doesn't answer. Where the host server is restarting, it
  // comes once that has started again.
  static async command(line: string): Promise<ConnectCommand> {
    await sleep(MockHosts.CONNECT_MS);
    const host = MockHosts.hosts.get(line.trim());
    if (!host) throw new Error(MockHosts.noAnswerFrom(line));
    if (MockHosts.restarting.has(line.trim())) await MockEvents.happens(OutsideEvents.RESTARTED, 0);
    const server = new MockHostServer(host);
    MockHosts.servers.set(line.trim(), (MockHosts.servers.get(line.trim()) ?? new Set()).add(server));
    return server;
  }

  // Why the app can't reach the mock host that line says how to reach, which hasn't been set up
  // since the app started, in the words of docker or ssh.
  private static noAnswerFrom(line: string) {
    const target = HostLine.read(line);
    if (!(target instanceof SshTarget)) return 'Error response from daemon: No such container: floqix';
    const { host, port } = target.addresses[0];
    return `ssh: connect to host ${host} port ${port}: Connection refused`;
  }
}
