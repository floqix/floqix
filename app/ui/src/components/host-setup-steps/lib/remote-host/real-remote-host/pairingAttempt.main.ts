// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one attempt at pairing with the host server that the app's command starts on a
// remote host, in a container or on the host itself, over an SSH connection that the app
// can't verify yet (see RemoteHost). It connects to the host server as the app does to any,
// and asks it to prove the pairing code that the command piped it (see
// app/host/src/pairing-codes/pairingCodes.ts), for a nonce of the attempt's own, with a proof
// tied to the host key the connection was shown. It ends with how that went: the host server
// proved the code (ProvedOutcome), the code expired (CodeExpiredOutcome), or it dropped, was
// refused or failed, as any attempt at connecting may (see ConnectFailure). What doesn't know
// the code counts as refused too, as when the command hasn't run there yet.
import crypto from 'node:crypto';
import { PairingCode } from '../../../../../../../host/src/pairing-code/pairingCode.ts';
import type { PairingRequest } from '../../../../../lib/bridge.ts';
import { HostServerConnection } from '../../../../../lib/hostServerConnection.main.ts';
import { SshClient } from '../../../../../lib/ssh-client/sshClient.main.ts';
import type { UnverifiedConnection } from '../../../../../lib/ssh-client/unverified-connection/unverifiedConnection.main.ts';
import { CodeExpiredOutcome } from '../connect-outcome/codeExpiredOutcome.main.ts';
import type { ConnectOutcome } from '../connect-outcome/connectOutcome.main.ts';
import { DroppedOutcome } from '../connect-outcome/droppedOutcome.main.ts';
import { ProvedOutcome } from '../connect-outcome/provedOutcome.main.ts';
import { RefusedOutcome } from '../connect-outcome/refusedOutcome.main.ts';
import { ConnectFailures } from './connect-failures/connectFailures.main.ts';

export class PairingAttempt {
  // How long an attempt may take, in ms, as something that isn't an SSH server may accept
  // the connection and say nothing.
  private static readonly LONGEST_MS = 20_000;

  private readonly sshConnection: UnverifiedConnection;
  private readonly appKey: string;
  private readonly request: PairingRequest;

  // An attempt at pairing with the host that request names, with the code it holds, through
  // sshConnection, with the app's public key (appKey), which the code was left for.
  constructor(sshConnection: UnverifiedConnection, appKey: string, request: PairingRequest) {
    this.sshConnection = sshConnection;
    this.appKey = appKey;
    this.request = request;
  }

  // Pairs with the host server, lets go of the connection again, and says how that went.
  // signal ends the attempt, as dropped.
  async run(signal: AbortSignal): Promise<ConnectOutcome> {
    const stop = () => void this.sshConnection.command.kill();
    const late = setTimeout(stop, PairingAttempt.LONGEST_MS);
    signal.addEventListener('abort', stop, { once: true });
    if (signal.aborted) stop();
    try {
      return await this.pairThrough(await HostServerConnection.open(this.sshConnection.command, this.request.kind));
    } catch (error) {
      // ssh may have more to say than it had as the connection ended.
      return SshClient.refusedKey(await this.sshConnection.whatItSaid()) ? new RefusedOutcome() : ConnectFailures.of(error, this.request);
    } finally {
      clearTimeout(late);
      signal.removeEventListener('abort', stop);
    }
  }

  // Whether proof, as a host server sent it, is the proof of code for nonce and the host key
  // hostKey (see PairingCode.proofOf), compared in a time that doesn't tell how much of it
  // matched.
  static proves(proof: unknown, code: string, nonce: string, hostKey: string) {
    if (typeof proof !== 'string') return false;
    const expected = Buffer.from(PairingCode.proofOf(code, nonce, hostKey));
    const given = Buffer.from(proof);
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  }

  // Asks the host server at the other end of connection for the proof, checks it, and closes
  // the connection.
  private async pairThrough(connection: HostServerConnection): Promise<ConnectOutcome> {
    const nonce = crypto.randomBytes(16).toString('hex');
    try {
      const { proof, user } = await connection.request('pair', { key: this.appKey, nonce });
      const hostKey = this.sshConnection.hostKey();
      return hostKey && PairingAttempt.proves(proof, this.request.code, nonce, hostKey) ? new ProvedOutcome(hostKey, user) : new RefusedOutcome();
    } catch (error) {
      return connection.isClosed() ? new DroppedOutcome() : PairingAttempt.withoutProof(error);
    } finally {
      connection.close();
    }
  }

  // How the attempt ends, by error, which the host server answered with rather than a proof:
  // the code has expired, or the host server has none for this app, or it's from before
  // pairing, and the command puts a newer one in its place.
  private static withoutProof(error: unknown) {
    return error instanceof Error && error.message.includes('has expired') ? new CodeExpiredOutcome() : new RefusedOutcome();
  }
}
