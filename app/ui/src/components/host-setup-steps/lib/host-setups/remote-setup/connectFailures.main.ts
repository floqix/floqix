// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how an attempt at connecting to the host server on a remote host failed, by what
// kept the connection from opening, for the attempts that pair with a host (PairingAttempt)
// and that connect to one the app has already (ReconnectAttempt).
import type { HostProblem, PairingRequest } from '../../../../../lib/bridge.ts';
import { Ssh } from '../../../../../lib/ssh/ssh.main.ts';
import { WrongHostKind } from '../../../../../lib/wrongHostKind.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';

// How an attempt at connecting failed:
// - 'dropped': the connection ended before anything answered, as when the host server has
//   only just started, and its SSH server isn't up yet.
// - 'refused': something answered, but it hasn't authorized the app's key, as when the command
//   hasn't run there yet: another SSH server, or a host server that's there from before. A
//   host server from an older version of the app counts as refused too, as the command
//   updates it.
// - 'failed': something is wrong that trying again won't change (problem).
export type ConnectFailure = { kind: 'dropped' | 'refused' } | { kind: 'failed'; problem: HostProblem };

export class ConnectFailures {
  // How the attempt at the host that request names failed, by error, which kept the connection
  // from opening: what the host server said, or ssh, last.
  static of(error: unknown, { kind, address, port }: PairingRequest): ConnectFailure {
    const said = error instanceof Error ? error.message : String(error);
    if (WrongHostKind.isSaid(said)) return { kind: 'failed', problem: SetupProblems.wrongKind(kind, address, port) };
    if (SetupProblems.isNewer(said)) return { kind: 'failed', problem: SetupProblems.newer(kind, address) };
    return { kind: Ssh.refusedKey(said) || SetupProblems.isAnotherVersion(error) ? 'refused' : 'dropped' };
  }
}
