// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a remote host, at the address and port you gave Add a container, Add a host or
// Reconnect, where the app looks for the host server that its command starts, and pairs with
// it, over SSH (see RemoteSetup). Paired with it, the app trusts the host key it proved, and
// it alone there, from then on (SshClient.trust). With a host it has already, it first tries the
// host key it trusts, as one that still has the app's key needs no pairing (reconnect).
// Either ends paired (PairedOutcome), with the line that says how to reach the host from then
// on, or as the attempt it made did: the host is unknown (UnknownHostOutcome), as it is too
// when the app hasn't paired with it before, the code expired, or it dropped, was refused or
// failed.
import type { PairingRequest } from '../../../../../lib/bridge.ts';
import { RealHostReach } from '../../../../../lib/host-reach/realHostReach.main.ts';
import { SshTarget } from '../../../../../lib/host-target/sshTarget.ts';
import { HostLine } from '../../../../../lib/hostLine.ts';
import { SshClient, type UnverifiedConnection } from '../../../../../lib/ssh-client/sshClient.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';
import { ConnectedOutcome } from './connect-outcome/connectedOutcome.main.ts';
import type { ConnectOutcome } from './connect-outcome/connectOutcome.main.ts';
import { FailedOutcome } from './connect-outcome/failedOutcome.main.ts';
import { PairedOutcome } from './connect-outcome/pairedOutcome.main.ts';
import { ProvedOutcome } from './connect-outcome/provedOutcome.main.ts';
import { UnknownHostOutcome } from './connect-outcome/unknownHostOutcome.main.ts';
import { PairingAttempt } from './pairingAttempt.main.ts';
import type { PortAnswer } from './port-answer/portAnswer.main.ts';
import { PortProbe } from './portProbe.main.ts';
import { ReconnectAttempt } from './reconnectAttempt.main.ts';
import type { SetupHost } from './SetupHost.main.ts';

export class RemoteHost implements SetupHost {
  private readonly request: PairingRequest;
  private readonly folder: string;
  private readonly sshClient: SshClient;

  // The host that request names, for the app whose files are in its data folder (folder).
  constructor(request: PairingRequest, folder: string) {
    this.request = request;
    this.folder = folder;
    this.sshClient = new SshClient(folder);
  }

  // What's at the address and port now. signal ends the look.
  look(signal: AbortSignal): Promise<PortAnswer> {
    return PortProbe.run(this.request, signal);
  }

  // Tries to connect to the host server there, once, with the host key and the user that the
  // app reached the host with until now, wherever that was. Reached where it was, it keeps
  // each address it had. signal ends the attempt, as dropped.
  async reconnect(signal: AbortSignal): Promise<ConnectOutcome> {
    const { address, port, reach = '' } = this.request;
    const known = HostLine.read(reach);
    if (!(known instanceof SshTarget)) return new UnknownHostOutcome();
    const here = HostLine.lineOf(new SshTarget(known.user, [{ host: address, port }], known.hostKey));
    const outcome = await new ReconnectAttempt(new RealHostReach(), this.folder, this.request).run(here, signal);
    if (!(outcome instanceof ConnectedOutcome)) return outcome;
    return new PairedOutcome(HostLine.isAt(reach, address, port) ? reach : here);
  }

  // Tries to pair with the host server there, once, and trusts its host key once it has
  // proved the code. signal ends the attempt, as dropped.
  async pair(signal: AbortSignal): Promise<ConnectOutcome> {
    let appKey: string;
    try {
      appKey = await this.sshClient.publicKey();
    } catch (error) {
      return new FailedOutcome(SetupProblems.ofKey(error));
    }
    signal.throwIfAborted();
    let connection: UnverifiedConnection;
    try {
      connection = await this.sshClient.connectUnverified(this.request.address, this.request.port);
    } catch (error) {
      return new FailedOutcome(SetupProblems.ofSsh(error));
    }
    try {
      const outcome = await new PairingAttempt(connection, appKey, this.request).run(signal);
      return outcome instanceof ProvedOutcome ? await this.trust(outcome.hostKey, outcome.user) : outcome;
    } finally {
      await connection.close();
    }
  }

  // Trusts the host key (hostKey) from now on, and gives the line that reaches the host, where
  // Claude runs as user, or says what kept the app from saving the key.
  private async trust(hostKey: string, user?: string): Promise<ConnectOutcome> {
    const { address, port } = this.request;
    const target = new SshTarget(SshClient.USER, [{ host: address, port }], hostKey);
    try {
      await this.sshClient.trust(target);
    } catch (error) {
      return new FailedOutcome(SetupProblems.ofKeeping(error));
    }
    return new PairedOutcome(HostLine.lineOf(target), user);
  }
}
