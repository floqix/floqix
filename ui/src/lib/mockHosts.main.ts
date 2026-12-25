// Runs in the main process (see the top of main.ts): mocks of hosts, in an app started with
// --mock-hosts, which reaches no real one, as few machines can show what comes once a host
// is reached. A mock claude (--mock-claude) works in their chats (see ClaudeInput.main.ts).
// A host that Add a container or Add a host has set up since the app started (reached)
// connects to a mock of its host server (MockHostServer) after a moment, as a host that
// answers would, where Claude isn't signed in yet, as on a new one. Any other stays
// offline, as a host that doesn't answer would. With --mock-hosts-ready as well, every host
// answers from the start, with Claude signed in, as hosts set up earlier would, for what
// the app does once a container or an SSH host is ready.
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';
import type { ConnectCommand } from './hostServerConnection.main.ts';
import type { MockHost } from './mock-host-server/interfaces/MockHost.main.ts';
import { MockAccount } from './mock-host-server/mockAccount.main.ts';
import { MockHostServer } from './mock-host-server/mockHostServer.main.ts';

export class MockHosts {
  // Whether the app was started with --mock-hosts.
  static readonly ON = app.commandLine.hasSwitch('mock-hosts');

  // Whether every host answers from the start, with Claude signed in (--mock-hosts-ready).
  private static readonly READY = app.commandLine.hasSwitch('mock-hosts-ready');

  // How long an attempt to reach a mock host takes, in ms, about as long as reaching a
  // host over SSH does, long enough for Retry to show it trying; and how long its claude
  // takes to say something, about as long as one does in a container.
  private static readonly CONNECT_MS = 1200;
  private static readonly PACE_MS = 400;

  // The mock hosts reached since the app started, by the line that says how to reach each,
  // trimmed, as the app keeps it.
  private static readonly hosts = new Map<string, MockHost>();

  // Whether Add a container or Add a host has set up the host line says how to reach.
  static has(line: string) {
    return MockHosts.hosts.has(line.trim());
  }

  // Add a container or Add a host has set up the host line says how to reach, so it answers
  // from now on.
  static reached(line: string) {
    const key = line.trim();
    if (MockHosts.has(key)) return;
    MockHosts.hosts.set(key, { account: new MockAccount(), paceMs: MockHosts.PACE_MS });
  }

  // Whether Claude is signed in on the host line says how to reach.
  static isSignedIn(line: string) {
    return MockHosts.hosts.get(line.trim())?.account.isSignedIn() ?? false;
  }

  // What joins the app to the mock host server of the host line says how to reach, in place
  // of docker or ssh, after a moment, when it has been set up since the app started, or was
  // ready from the start (READY), or else a rejection, as for a host that doesn't answer.
  static async command(line: string): Promise<ConnectCommand> {
    await sleep(MockHosts.CONNECT_MS);
    if (MockHosts.READY) MockHosts.readied(line);
    const host = MockHosts.hosts.get(line.trim());
    if (!host) throw new Error("A mock host doesn't answer until Add a container or Add a host has set it up.");
    return new MockHostServer(host);
  }

  // The host line says how to reach was set up before the app started, and Claude signed in
  // there.
  private static readied(line: string) {
    MockHosts.reached(line);
    MockHosts.hosts.get(line.trim())?.account.signIn();
  }
}
