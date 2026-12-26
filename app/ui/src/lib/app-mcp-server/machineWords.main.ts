// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how the machine that a project's sessions run on reads to Claude, in what the
// app's own MCP server tells it (see ListSessionsTool), and what keeps the app from reaching
// it.
import { AgeWords } from '../ageWords.ts';
import type { AllSessions } from '../allSessions.main.ts';
import type { Host } from '../bridge.ts';
import { HostLine } from '../hostLine.ts';

export class MachineWords {
  // The local machine, by whose it is, as a Claude on a host might take "local machine" for
  // the one it runs on.
  private static readonly LOCAL_MACHINE = "the user's local machine";

  // The machine, by its name in the app: "container on build-box" or "SSH host gpu-1" for a
  // host, or the local machine for none.
  static of(host: Host | undefined) {
    if (!host) return MachineWords.LOCAL_MACHINE;
    if (host.linux) return `SSH host ${host.name}`;
    const local = host.reach !== undefined && HostLine.isLocalMachine(host.reach);
    return `container on ${local ? MachineWords.LOCAL_MACHINE : host.name}`;
  }

  // That the app can't reach a host, and since when, by its connection to it (see
  // connectionTo in AllSessions), or undefined while it can.
  static offline(host: Host, connection: ReturnType<AllSessions['connectionTo']>) {
    if (connection?.status() === 'connected') return undefined;
    if (!connection) return host.linux ? 'not set up' : 'offline';
    const since = connection.offlineSince();
    return since === undefined ? 'offline since Floqix started' : `went offline ${AgeWords.inWords(Date.now() - since)}`;
  }
}
