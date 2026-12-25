// Runs in the main process (see the top of main.ts): mocks of hosts, in an app started with
// --mock-hosts, which reaches no real one, as few machines can show what comes once a host
// is reached. A mock claude (--mock-claude) works in their chats (see ClaudeInput.main.ts).
// A host that Add a container or Add a host has set up since the app started (reached)
// connects to a mock of its host server (MockHostServer) after a moment, as a host that
// answers would, where Claude isn't signed in yet, as on a new one, and in a container, nor
// is Claude Code installed. Any other stays offline, as a host that doesn't answer would.
// One at an address from 198.51.100.1 to 198.51.100.254, which RFC 5737 keeps for examples,
// can't be set up (fails), to see what Add a container and Add a host say then.
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';
import type { ConnectCommand } from './hostServerConnection.main.ts';
import type { MockHost } from './mock-host-server/interfaces/MockHost.main.ts';
import { MockAccount } from './mock-host-server/mockAccount.main.ts';
import { MockHostServer } from './mock-host-server/mockHostServer.main.ts';
import { MockEvents } from './mockEvents.main.ts';

export class MockHosts {
  // Whether the app was started with --mock-hosts.
  static readonly ON = app.commandLine.hasSwitch('mock-hosts');

  // How long an attempt to reach a mock host takes, in ms, about as long as reaching a
  // host over SSH does, long enough for Retry to show it trying; and how long its claude
  // takes to say something, about as long as one does in a container.
  private static readonly CONNECT_MS = 1200;
  private static readonly PACE_MS = 400;

  // How long Claude Code's installer takes, in ms, a good deal less than the real one, which
  // downloads Claude Code.
  private static readonly INSTALL_MS = 4000;

  // The mock hosts reached since the app started, by the line that says how to reach each,
  // trimmed, as the app keeps it.
  private static readonly hosts = new Map<string, MockHost>();

  // Whether Add a container or Add a host has set up the host line says how to reach.
  static has(line: string) {
    return MockHosts.hosts.has(line.trim());
  }

  // Add a host has set up the host line says how to reach, with Claude Code, so it answers
  // from now on.
  static reached(line: string) {
    MockHosts.add(line, { account: new MockAccount(), paceMs: MockHosts.PACE_MS });
  }

  // The same for a container that Add a container has set up, which comes without Claude
  // Code. A test can hold back its install, or have it fail (see MockEvents).
  static reachedContainer(line: string) {
    const install = () => MockEvents.happens('installed', MockHosts.INSTALL_MS);
    MockHosts.add(line, { account: new MockAccount(), paceMs: MockHosts.PACE_MS, install });
  }

  // Keeps host as the one line says how to reach, unless it's there from before.
  private static add(line: string, host: MockHost) {
    if (!MockHosts.has(line)) MockHosts.hosts.set(line.trim(), host);
  }

  // Whether Claude Code is installed on the host line says how to reach.
  static hasClaudeCode(line: string) {
    return MockHosts.hosts.get(line.trim())?.install === undefined;
  }

  // Whether setting up the host at address fails.
  static fails(address: string) {
    return address.startsWith('198.51.100.');
  }

  // Whether Claude is signed in on the host line says how to reach.
  static isSignedIn(line: string) {
    return MockHosts.hosts.get(line.trim())?.account.isSignedIn() ?? false;
  }

  // What joins the app to the mock host server of the host line says how to reach, in place
  // of docker or ssh, after a moment, when it has been set up since the app started, or else
  // a rejection, as for a host that doesn't answer.
  static async command(line: string): Promise<ConnectCommand> {
    await sleep(MockHosts.CONNECT_MS);
    const host = MockHosts.hosts.get(line.trim());
    if (!host) throw new Error("A mock host doesn't answer until Add a container or Add a host has set it up.");
    return new MockHostServer(host);
  }
}
