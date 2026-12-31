// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one attempt at connecting to a remote host that the app has already, as its
// connection to the host does (see HostReach), with the user and the host key in the line it
// keeps for it (see HostLine). So a host that still knows the app needs no command run there
// (see RemoteHost). It ends with how that went: the host server answered, on the host whose
// key the app has (ConnectedOutcome); the SSH server there proved another host key
// (UnknownHostOutcome); or it dropped, was refused or failed, as any attempt at connecting may
// (see ConnectFailure).
import type { PairingRequest } from '../../../../../lib/bridge.ts';
import type { HostReach } from '../../../../../lib/host-reach/hostReach.main.ts';
import { HostServerConnection, type ConnectCommand } from '../../../../../lib/hostServerConnection.main.ts';
import { SshClient } from '../../../../../lib/ssh-client/sshClient.main.ts';
import { SetupProblems } from '../../../../../lib/setupProblems.main.ts';
import { ConnectedOutcome } from '../connect-outcome/connectedOutcome.main.ts';
import type { ConnectOutcome } from '../connect-outcome/connectOutcome.main.ts';
import { FailedOutcome } from '../connect-outcome/failedOutcome.main.ts';
import { UnknownHostOutcome } from '../connect-outcome/unknownHostOutcome.main.ts';
import { ConnectFailures } from './connectFailures.main.ts';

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
  async run(line: string, signal: AbortSignal): Promise<ConnectOutcome> {
    let command: ConnectCommand;
    try {
      command = await this.hostReach.command(line, this.folder);
    } catch (error) {
      return new FailedOutcome(SetupProblems.ofSsh(error));
    }
    const stop = () => void command.kill();
    signal.addEventListener('abort', stop, { once: true });
    if (signal.aborted) stop();
    try {
      (await HostServerConnection.open(command, this.request.kind)).close();
      return new ConnectedOutcome();
    } catch (error) {
      if (error instanceof Error && SshClient.showedAnotherKey(error.message)) return new UnknownHostOutcome();
      return ConnectFailures.of(error, this.request);
    } finally {
      signal.removeEventListener('abort', stop);
    }
  }
}
