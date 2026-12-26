// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one attempt at connecting to a remote host that the app has already, as its
// connection to the host does (see HostReach), with the user and the host key in the line it
// keeps for it (see HostLine). So a host that still knows the app needs no command run there
// (see RemoteHost). It ends with how that went (ReconnectOutcome).
import type { PairingRequest } from '../../../../lib/bridge.ts';
import type { HostReach } from '../../../../lib/host-connections/host-reach/hostReach.main.ts';
import { HostServerConnection, type ConnectCommand } from '../../../../lib/hostServerConnection.main.ts';
import { WrongHostKind } from '../../../../lib/wrongHostKind.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';
import { PairingAttempt, type PairingOutcome } from './pairingAttempt.main.ts';

// How an attempt at reconnecting ended:
// - 'connected': the host server answered, on the host whose key the app has.
// - 'unknown': the SSH server there proved another host key, so it may be another host, or
//   the same one set up anew, which only pairing with it can tell.
// - 'dropped', 'refused' or 'failed', as an attempt at pairing ends (see PairingOutcome). A
//   host server from an older version of the app counts as refused too, as the command
//   updates it.
export type ReconnectOutcome = { kind: 'connected' } | { kind: 'unknown' } | Exclude<PairingOutcome, { kind: 'paired' }>;

export class ReconnectAttempt {
  private readonly hostReach: HostReach;
  private readonly folder: string;
  private readonly request: PairingRequest;

  // An attempt at the host that request names, through hostReach, for the app whose files are
  // in its data folder (folder).
  constructor(hostReach: HostReach, folder: string, request: PairingRequest) {
    this.hostReach = hostReach;
    this.folder = folder;
    this.request = request;
  }

  // Connects as line says, lets go of the connection again, and says how that went. signal
  // ends the attempt, as dropped.
  async run(line: string, signal: AbortSignal): Promise<ReconnectOutcome> {
    let command: ConnectCommand;
    try {
      command = await this.hostReach.command(line, this.folder);
    } catch (error) {
      return { kind: 'failed', problem: SetupProblems.ofSsh(error) };
    }
    const stop = () => void command.kill();
    signal.addEventListener('abort', stop, { once: true });
    if (signal.aborted) stop();
    try {
      (await HostServerConnection.open(command, this.request.kind)).close();
      return { kind: 'connected' };
    } catch (error) {
      return ReconnectAttempt.outcomeOf(error, this.request);
    } finally {
      signal.removeEventListener('abort', stop);
    }
  }

  // How the attempt at the host that request names ended, by error, which kept the
  // connection from opening: what ssh said last, or the host server, for tests.
  static outcomeOf(error: unknown, { kind, address, port }: PairingRequest): ReconnectOutcome {
    const said = error instanceof Error ? error.message : String(error);
    if (said.includes('Host key verification failed')) return { kind: 'unknown' };
    if (WrongHostKind.isSaid(said)) return { kind: 'failed', problem: SetupProblems.wrongKind(kind, address, port) };
    if (SetupProblems.isNewer(said)) return { kind: 'failed', problem: SetupProblems.newer(kind, address) };
    return { kind: PairingAttempt.wasRefused(said) || SetupProblems.isAnotherVersion(error) ? 'refused' : 'dropped' };
  }
}
