// Runs in the main process (see the top of main.ts): a mock of a host that the app can reach, as
// it has been set up since the app started (see MockHosts, which keeps each). It connects to a mock
// of its host server (MockHostServer), where Claude Code isn't installed yet, nor Claude signed in,
// as on a new one. One whose hostname has the name of one of the VARIANTS in it, such as
// nightly-full-disk, is that one, to see what the Hosts page says of it.
//
// It runs the latest version of the host server (LATEST_VERSION), unless the app was started with
// --mock-host-version=<version>, such as 1.6.3, which it runs until it's updated: the app
// recreates the container on the local machine, and a remote host updates itself, from version
// 1.6.5 on, as a real one does from the first version that could.
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import type { InstallStage } from '../install-stage/installStage.ts';
import { InstallStages } from '../install-stage/installStages.ts';
import type { MockHost } from '../mock-host-server/interfaces/MockHost.main.ts';
import type { MockFloqixFolders } from '../mock-host-server/mockFloqixFolders.main.ts';
import { MockHostServer } from '../mock-host-server/mockHostServer.main.ts';
import { MockClaudeAccount } from '../mockClaudeAccount.main.ts';
import { VersionNumbers } from '../versionNumbers.ts';
import { MockHostsFeeder } from './mockHostsFeeder.main.ts';
import { OutsideEvents } from './outside-event/outsideEvents.main.ts';

export class ReachableMockHost implements MockHost {
  // The latest version of the host server, which it has once it's updated, and the one that it
  // starts with.
  static readonly LATEST_VERSION = '1.6.7';
  private static readonly STARTING_VERSION = MockHostsFeeder.HOST_VERSION || ReachableMockHost.LATEST_VERSION;

  // The first version of the host server that can update itself.
  private static readonly FIRST_TO_UPDATE_ITSELF = '1.6.5';

  // What happens as each stage of Claude Code's installer is done, and how long the stage
  // takes, in ms, a good deal less than the real one's, which downloads Claude Code.
  private static readonly INSTALL = [
    { stage: InstallStages.INSTALLER, event: OutsideEvents.INSTALLER_DOWNLOADED, ms: 600 },
    { stage: InstallStages.CLAUDE_CODE, event: OutsideEvents.CLAUDE_CODE_DOWNLOADED, ms: 2600 },
    { stage: InstallStages.SET_UP, event: OutsideEvents.CLAUDE_CODE_SET_UP, ms: 800 },
  ] as const;

  // How long its host server takes to install its latest version, and then until it restarts,
  // in ms.
  private static readonly UPDATE_MS = 2000;
  private static readonly RESTART_MS = 500;

  // The mock hosts that have something wrong with them, or an older host server, by the name
  // that each has in its hostname: one from before the health checks, from before it said what
  // each of them found, or from before claude there loaded a project's copies. Where claude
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

  // What its host server knows of it (see MockHost). Its claude takes about as long to say
  // something as one does in a container. A test can hold back, or have fail, each stage of
  // Claude Code's install, and the update of its host server (see MockHostsFeeder).
  readonly account = new MockClaudeAccount();
  readonly paceMs = 400;
  version = ReachableMockHost.STARTING_VERSION;
  install?: (stage: InstallStage) => Promise<void> = ReachableMockHost.installStage;
  readonly update?: () => Promise<string>;
  crashing?: boolean;
  noInternet?: boolean;
  problem?: string;
  healthReport?: string;
  withoutCopies?: boolean;
  floqixFolders?: MockFloqixFolders;

  // The app's connections to its host server, which updating it ends.
  private readonly servers = new Set<MockHostServer>();
  // Whether its host server has gone to start again, which answers once it has (see
  // RestartedEvent).
  private hasGoneToRestart = false;

  // The host that line says how to reach.
  constructor(line: string) {
    if (!VersionNumbers.isNewer(ReachableMockHost.FIRST_TO_UPDATE_ITSELF, this.version)) this.update = () => this.installUpdate();
    for (const [name, variant] of ReachableMockHost.VARIANTS) if (line.includes(name)) Object.assign(this, variant);
  }

  // What joins the app to its host server, in place of docker or ssh. While that restarts, it
  // comes once it has started again.
  async connect(): Promise<ConnectCommand> {
    if (this.hasGoneToRestart) await MockHostsFeeder.waitFor(OutsideEvents.RESTARTED, 0);
    const server = new MockHostServer(this);
    this.servers.add(server);
    return server;
  }

  // It has been updated, by recreating its container or by its host server itself, so it runs
  // the latest version from now on, which says all that its health checks found and has claude
  // load a project's copies, and its connections end, as either ends them, for the app to
  // connect again.
  updated() {
    this.version = ReachableMockHost.LATEST_VERSION;
    this.healthReport = undefined;
    this.withoutCopies = undefined;
    for (const server of this.servers) server.kill();
    this.servers.clear();
  }

  // Goes through stage of Claude Code's installer, as a test may hold it back or have it fail
  // (see MockHostsFeeder), for as long as it takes here.
  private static async installStage(stage: InstallStage) {
    const install = ReachableMockHost.INSTALL.find((each) => each.stage === stage);
    if (install !== undefined) await MockHostsFeeder.waitFor(install.event, install.ms);
  }

  // Has its host server install its latest version, and gives that, after which it restarts as
  // that, as a real one does once it has answered.
  private async installUpdate() {
    await MockHostsFeeder.waitFor(OutsideEvents.UPDATED, ReachableMockHost.UPDATE_MS);
    setTimeout(() => {
      this.hasGoneToRestart = true;
      this.updated();
    }, ReachableMockHost.RESTART_MS);
    return ReachableMockHost.LATEST_VERSION;
  }
}
