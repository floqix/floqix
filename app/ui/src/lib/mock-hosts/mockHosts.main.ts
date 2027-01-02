// Runs in the main process (see the top of main.ts): mocks of hosts, in an app started with
// --mock-hosts, which reaches no real one, as few machines can show what comes once a host
// is reached. A mock claude (--mock-claude) works in their chats (see ClaudeCliProvider).
// This keeps each host that has been set up since the app started, by Add a container, Add a host
// or Reconnect (reached), by the line that says how to reach it. The app connects to one after a
// moment, as to a host that answers (see ReachableMockHost). Any other stays offline, as a host
// that doesn't answer would. One at an address from 198.51.100.1 to 198.51.100.254, which RFC 5737
// keeps for examples, can't be set up (fails), to see what the dialog says then.
import { setTimeout as sleep } from 'node:timers/promises';
import { SshTarget } from '../host-target/sshTarget.ts';
import { HostLine } from '../hostLine.ts';
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import { MockClaudeAccount } from '../mockClaudeAccount.main.ts';
import { ReachableMockHost } from './reachableMockHost.main.ts';

export class MockHosts {
  // The latest version of the host server, as the website would say it (see
  // HostServerReleases).
  static readonly LATEST_VERSION = ReachableMockHost.LATEST_VERSION;

  // How long an attempt to reach a mock host takes, in ms, about as long as reaching a
  // host over SSH does, long enough for Retry to show it trying.
  private static readonly CONNECT_MS = 1200;

  // The mock hosts reached since the app started, by the line that says how to reach each,
  // trimmed, as the app keeps it.
  private static readonly hosts = new Map<string, ReachableMockHost>();

  // Whether the host line says how to reach has been set up since the app started.
  static has(line: string) {
    return MockHosts.of(line) !== undefined;
  }

  // The host line says how to reach has just been set up, so it answers from now on, unless it
  // did before.
  static reached(line: string) {
    if (!MockHosts.has(line)) MockHosts.hosts.set(line.trim(), new ReachableMockHost(line));
  }

  // The app has updated the host line says how to reach, by recreating its container.
  static updated(line: string) {
    MockHosts.of(line)?.updated();
  }

  // Whether Claude Code is installed on the host line says how to reach.
  static hasClaudeCode(line: string) {
    return MockHosts.of(line)?.install === undefined;
  }

  // Whether setting up the host at address fails.
  static fails(address: string) {
    return address.startsWith('198.51.100.');
  }

  // Claude's sign-in on the host line says how to reach, or none on one that hasn't been set
  // up.
  static accountOf(line: string) {
    return MockHosts.of(line)?.account ?? new MockClaudeAccount();
  }

  // What joins the app to the mock host server of the host line says how to reach, in place
  // of docker or ssh, after a moment, when it has been set up since the app started, or else
  // a rejection, as for a host that doesn't answer.
  static async command(line: string): Promise<ConnectCommand> {
    await sleep(MockHosts.CONNECT_MS);
    const host = MockHosts.of(line);
    if (!host) throw new Error(MockHosts.noAnswerFrom(line));
    return host.connect();
  }

  private static of(line: string) {
    return MockHosts.hosts.get(line.trim());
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
