// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one attempt at connecting to a remote host that the app has already, as its
// connection to the host does (see HostReach), with the user and the host key in the line it
// keeps for it (see HostLine). So a host that still knows the app needs no command run there
// (see RemoteHost). It ends with how that went (ReconnectOutcome).
import type { PairingRequest } from '../../../../../lib/bridge.ts';
import type { HostReach } from '../../../../../lib/host-reach/hostReach.main.ts';
import { HostServerConnection, type ConnectCommand } from '../../../../../lib/hostServerConnection.main.ts';
import { Ssh } from '../../../../../lib/ssh/ssh.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';
import { ConnectFailures, type ConnectFailure } from './connectFailures.main.ts';

// How an attempt at reconnecting ended:
// - 'connected': the host server answered, on the host whose key the app has.
// - 'unknown': the SSH server there proved another host key, so it may be another host, or
//   the same one set up anew, which only pairing with it can tell.
// - 'dropped', 'refused' or 'failed', as any attempt at connecting may (see ConnectFailure).
export type ReconnectOutcome = { kind: 'connected' } | ReconnectFailure;

// How an attempt at reconnecting ended when it didn't connect (see ReconnectOutcome): the host
// is unknown, or connecting failed.
export type ReconnectFailure = { kind: 'unknown' } | ConnectFailure;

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
      if (error instanceof Error && Ssh.showedAnotherKey(error.message)) return { kind: 'unknown' };
      return ConnectFailures.of(error, this.request);
    } finally {
      signal.removeEventListener('abort', stop);
    }
  }
}
