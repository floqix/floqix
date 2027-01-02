// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how an attempt at connecting to the host server on a remote host failed, by what
// kept the connection from opening, for the attempts that pair with a host (PairingAttempt)
// and that connect to one the app has already (ReconnectAttempt).
import type { PairingRequest } from '../../../../../../lib/bridge.ts';
import { SshClient } from '../../../../../../lib/ssh-client/sshClient.main.ts';
import { WrongHostKind } from './wrongHostKind.main.ts';
import { SetupProblems } from '../../../../../../lib/setupProblems.main.ts';
import type { ConnectFailure } from '../../connect-outcome/connectFailure.main.ts';
import { DroppedOutcome } from '../../connect-outcome/droppedOutcome.main.ts';
import { FailedOutcome } from '../../connect-outcome/failedOutcome.main.ts';
import { RefusedOutcome } from '../../connect-outcome/refusedOutcome.main.ts';

export class ConnectFailures {
  // How the attempt at the host that request names failed, by error, which kept the connection
  // from opening: what the host server said, or ssh, last.
  static of(error: unknown, { kind, address, port }: PairingRequest): ConnectFailure {
    const said = error instanceof Error ? error.message : String(error);
    if (WrongHostKind.isSaid(said)) return new FailedOutcome(SetupProblems.wrongKind(kind, address, port));
    if (SetupProblems.isNewer(said)) return new FailedOutcome(SetupProblems.newer(kind, address));
    return SshClient.refusedKey(said) || SetupProblems.isAnotherVersion(error) ? new RefusedOutcome() : new DroppedOutcome();
  }
}
