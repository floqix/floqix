// Runs in the main process (see the top of main.ts): a remote host, whose host server the app
// reaches over SSH. Paired with it, the app trusts the host key it proved, and it alone there,
// from then on (SshClient.trust). With a host it has already, it first tries the host key it
// trusts, as one that still has the app's key needs no pairing (reconnect).
import type { PairingRequest } from '../../../../../lib/bridge.ts';
import { SshTarget } from '../../../../../lib/host-target/sshTarget.ts';
import { HostLine } from '../../../../../lib/hostLine.ts';
import { SshClient } from '../../../../../lib/ssh-client/sshClient.main.ts';
import { SshClientProvider } from '../../../../../lib/ssh-client/sshClientProvider.main.ts';
import type { UnverifiedConnection } from '../../../../../lib/ssh-client/unverified-connection/unverifiedConnection.main.ts';
import { SetupProblems } from '../../../../../lib/setupProblems.main.ts';
import { ConnectedOutcome } from '../connect-outcome/connectedOutcome.main.ts';
import type { ConnectOutcome } from '../connect-outcome/connectOutcome.main.ts';
import { FailedOutcome } from '../connect-outcome/failedOutcome.main.ts';
import { PairedOutcome } from '../connect-outcome/pairedOutcome.main.ts';
import { ProvedOutcome } from '../connect-outcome/provedOutcome.main.ts';
import { UnknownHostOutcome } from '../connect-outcome/unknownHostOutcome.main.ts';
import type { PortAnswer } from '../port-answer/portAnswer.main.ts';
import { RemoteHost } from '../remoteHost.main.ts';
import { PairingAttempt } from './pairingAttempt.main.ts';
import { ReconnectAttempt } from './reconnectAttempt.main.ts';
import { RemotePort } from './remotePort.main.ts';

export class RealRemoteHost extends RemoteHost {
  private readonly sshClient: SshClient;

  // The host that request names, which sshClient, the app's own unless it's given another,
  // logs in to.
  constructor(request: PairingRequest, sshClient: SshClient = SshClientProvider.get()) {
    super(request);
    this.sshClient = sshClient;
  }

  protected look(signal: AbortSignal): Promise<PortAnswer> {
    return new RemotePort(this.request).answer(signal);
  }

  // It connects with the host key and the user that the app reached the host with until now,
  // wherever that was. Reached where it was, it keeps each address it had.
  protected async reconnect(signal: AbortSignal): Promise<ConnectOutcome> {
    const { address, port, reach = '' } = this.request;
    const known = HostLine.read(reach);
    if (!(known instanceof SshTarget)) return new UnknownHostOutcome();
    const here = new SshTarget(known.user, [{ host: address, port }], known.hostKey);
    const outcome = await new ReconnectAttempt(this.sshClient, this.request).run(here, signal);
    if (!(outcome instanceof ConnectedOutcome)) return outcome;
    return new PairedOutcome(HostLine.isAt(reach, address, port) ? reach : HostLine.lineOf(here));
  }

  // It trusts the host key once the host server has proved the code.
  protected async pair(signal: AbortSignal): Promise<ConnectOutcome> {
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
