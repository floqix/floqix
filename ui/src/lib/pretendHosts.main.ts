// Runs in the main process (see the top of main.ts): stand-ins for hosts, in an app started
// with --mock-hosts, which reaches no host, as few computers can show what comes once a
// host is reached, as --mock-claude stands in for claude (see ClaudeInput.main.ts). A host
// that Add a container has set up since the app started (reached) connects to a stand-in
// for its host server (PretendHostServer) after a moment, as a host that answers would,
// where Claude isn't signed in yet, as on a new one. Any other stays offline, as a host
// that doesn't answer would.
import { once } from 'node:events';
import net, { type AddressInfo } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';
import type { ConnectCommand } from './hostServerConnection.main.ts';
import type { PretendHost } from './pretend-host-server/interfaces/PretendHost.main.ts';
import { PretendAccount } from './pretend-host-server/pretendAccount.main.ts';
import { PretendHostServer } from './pretend-host-server/pretendHostServer.main.ts';

export class PretendHosts {
  // Whether the app was started with --mock-hosts.
  static readonly ON = app.commandLine.hasSwitch('mock-hosts');

  // How long a try to reach a stand-in host takes, in ms, about as long as reaching a host
  // over SSH does, long enough for Retry to show it trying; and how long its claude takes
  // to say something, about as long as one does in a container.
  private static readonly CONNECT_MS = 1200;
  private static readonly PACE_MS = 400;

  // The stand-in hosts reached since the app started, by the line that says how to reach
  // each, trimmed, as the app keeps it.
  private static readonly hosts = new Map<string, PretendHost>();

  // Whether Add a container has set up the host line says how to reach.
  static has(line: string) {
    return PretendHosts.hosts.has(line.trim());
  }

  // Add a container has set up the host line says how to reach, so it answers from now on.
  static async reached(line: string) {
    const key = line.trim();
    if (PretendHosts.has(key)) return;
    PretendHosts.hosts.set(key, { account: new PretendAccount(), port: await PretendHosts.freePort(), paceMs: PretendHosts.PACE_MS });
  }

  // Whether Claude is signed in on the host line says how to reach.
  static isSignedIn(line: string) {
    return PretendHosts.hosts.get(line.trim())?.account.isSignedIn() ?? false;
  }

  // What joins the app to the stand-in host server of the host line says how to reach, in
  // place of docker or ssh, after a moment, when Add a container has set it up since the
  // app started, or else a rejection, as for a host that doesn't answer.
  static async command(line: string): Promise<ConnectCommand> {
    await sleep(PretendHosts.CONNECT_MS);
    const host = PretendHosts.hosts.get(line.trim());
    if (!host) throw new Error("A stand-in container doesn't answer until Add a container has set it up.");
    return new PretendHostServer(host);
  }

  // A port of this computer's localhost that nothing listens at now, for a stand-in host's
  // claude to have the browser come back to.
  private static async freePort() {
    const server = net.createServer().listen(0, '127.0.0.1');
    await once(server, 'listening');
    const { port } = server.address() as AddressInfo;
    server.close();
    return port;
  }
}
