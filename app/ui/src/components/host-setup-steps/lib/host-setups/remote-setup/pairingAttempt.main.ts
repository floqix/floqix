// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one attempt at pairing with the host server that the app's command starts on a
// remote host, in a container or on the host itself, over the app's first login to its SSH
// server (see RemoteHost). It connects to the host server as the app does to any, and asks it
// to prove the pairing code that the command piped it (see app/host/src/pairing.ts), for a
// nonce of the attempt's own, with a proof tied to the host key the login was shown. It ends
// with how that went (PairingOutcome).
import crypto from 'node:crypto';
import { Pairing } from '../../../../../../../host/src/pairing.ts';
import type { PairingRequest } from '../../../../../lib/bridge.ts';
import { HostServerConnection } from '../../../../../lib/hostServerConnection.main.ts';
import { Ssh } from '../../../../../lib/ssh/ssh.main.ts';
import type { PairingLogin } from '../../../../../lib/ssh/PairingLogin.main.ts';
import { ConnectFailures, type ConnectFailure } from './connectFailures.main.ts';

// How an attempt at pairing ended:
// - 'paired': the host server proved the code, with a proof tied to the key ssh was shown
//   (hostKey), which nothing in its place could have made. Claude runs there as user, which a
//   container from before it said so leaves out.
// - 'code-expired': the host server no longer proves the code, as it kept it for 15 minutes.
// - 'dropped', 'refused' or 'failed', as any attempt at connecting may (see ConnectFailure).
//   What doesn't know the code counts as refused too, as when the command hasn't run there yet.
export type PairingOutcome = { kind: 'paired'; hostKey: string; user?: string } | PairingFailure;

// How an attempt at pairing ended when it didn't pair (see PairingOutcome): the code expired,
// or connecting failed.
export type PairingFailure = { kind: 'code-expired' } | ConnectFailure;

// What an attempt needs of the login it goes through (see FirstLogin), for its tests too.
export type { PairingLogin };

export class PairingAttempt {
  // How long an attempt may take, in ms, as something that isn't an SSH server may accept
  // the connection and say nothing.
  private static readonly LONGEST_MS = 20_000;

  private readonly login: PairingLogin;
  private readonly appKey: string;
  private readonly request: PairingRequest;

  // An attempt at pairing with the host that request names, with the code it holds, through
  // login, with the app's public key (appKey), which the code was left for.
  constructor(login: PairingLogin, appKey: string, request: PairingRequest) {
    this.login = login;
    this.appKey = appKey;
    this.request = request;
  }

  // Pairs with the host server, lets go of the connection again, and says how that went.
  // signal ends the attempt, as dropped.
  async run(signal: AbortSignal): Promise<PairingOutcome> {
    const stop = () => void this.login.command.kill();
    const late = setTimeout(stop, PairingAttempt.LONGEST_MS);
    signal.addEventListener('abort', stop, { once: true });
    if (signal.aborted) stop();
    try {
      return await this.pairThrough(await HostServerConnection.open(this.login.command, this.request.kind));
    } catch (error) {
      // ssh may have more to say than it had as the connection ended.
      return Ssh.refusedKey(await this.login.whatItSaid()) ? { kind: 'refused' } : ConnectFailures.of(error, this.request);
    } finally {
      clearTimeout(late);
      signal.removeEventListener('abort', stop);
    }
  }

  // Whether proof, as a host server sent it, is the proof of code for nonce and the host key
  // hostKey (see Pairing.proofOf), compared in a time that doesn't tell how much of it matched.
  static proves(proof: unknown, code: string, nonce: string, hostKey: string) {
    if (typeof proof !== 'string') return false;
    const expected = Buffer.from(Pairing.proofOf(code, nonce, hostKey));
    const given = Buffer.from(proof);
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  }

  // Asks the host server at the other end of connection for the proof, checks it, and closes
  // the connection.
  private async pairThrough(connection: HostServerConnection): Promise<PairingOutcome> {
    const nonce = crypto.randomBytes(16).toString('hex');
    try {
      const { proof, user } = await connection.request('pair', { key: this.appKey, nonce });
      const hostKey = this.login.hostKey();
      return hostKey && PairingAttempt.proves(proof, this.request.code, nonce, hostKey) ? { kind: 'paired', hostKey, user } : { kind: 'refused' };
    } catch (error) {
      return connection.isClosed() ? { kind: 'dropped' } : PairingAttempt.withoutProof(error);
    } finally {
      connection.close();
    }
  }

  // How the attempt ends, by error, which the host server answered with rather than a proof:
  // the code has expired, or the host server has none for this app, or it's from before
  // pairing, and the command puts a newer one in its place.
  private static withoutProof(error: unknown): PairingOutcome {
    return { kind: error instanceof Error && error.message.includes('has expired') ? 'code-expired' : 'refused' };
  }
}
