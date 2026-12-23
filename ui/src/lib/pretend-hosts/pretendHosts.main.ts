// Runs in the main process (see the top of main.ts): stand-ins for hosts, in an app started
// with --mock-hosts, which reaches no host, as few computers can show what comes once a
// host is reached, as --mock-claude stands in for claude (see ClaudeInput.main.ts). Add a
// host's check, and its pairing with a new host, pass every step after a moment, without
// running docker or ssh (see HostCheck.pretend), and a host whose line it has checked or
// paired since the app started connects to a stand-in host server (PretendHostServer)
// after a moment, as a host that answers would. Any other stays offline, as a host that
// doesn't answer would.
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';
import { HostServerConnection } from '../hostServerConnection.main.ts';
import { PretendHostServer } from './pretendHostServer.main.ts';

export class PretendHosts {
  // Whether the app was started with --mock-hosts.
  static readonly ON = app.commandLine.hasSwitch('mock-hosts');

  // How long a try to reach a stand-in host takes, in ms, about as long as reaching a host
  // over SSH does, long enough for Retry to show it trying.
  private static readonly CONNECT_MS = 1200;

  // The lines that say how to reach a host that Add a host's check has passed since the
  // app started, trimmed, as Add a host keeps them.
  private static readonly reachedLines = new Set<string>();

  // Add a host's check, or its pairing, has passed for the host line says how to reach, so
  // it answers from now on.
  static reached(line: string) {
    PretendHosts.reachedLines.add(line.trim());
  }

  // A connection to the stand-in host server of the host line says how to reach, after a
  // moment, when Add a host's check has passed for it since the app started, or else a
  // rejection, as for a host that doesn't answer.
  static async open(line: string): Promise<HostServerConnection> {
    await sleep(PretendHosts.CONNECT_MS);
    if (!PretendHosts.reachedLines.has(line.trim())) throw new Error("A stand-in container doesn't answer until Add a container has checked it.");
    return HostServerConnection.open(new PretendHostServer());
  }
}
