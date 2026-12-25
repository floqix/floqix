// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a remote host, at the address and port you gave Add a container or Add a host,
// where the app looks for the host server that its command starts, and pairs with it, over SSH
// (see RemoteSetup). Paired with it, the app trusts the host key it proved, and it alone
// there, from then on (KnownHosts.pin).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { AppKey } from '../../../../../../../../../../lib/appKey.main.ts';
import { KnownHosts } from '../../../../../../../../../../lib/knownHosts.main.ts';
import type { PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../../lib/hostLine.ts';
import { Ssh } from '../../../../../../../../../../lib/ssh.main.ts';
import { PortProbe, type PortAnswer } from '../portProbe.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';
import { PairingAttempt, type PairingOutcome } from './pairingAttempt.main.ts';

// How pairing with a host went (see PairingOutcome): paired, with the line that says how to
// reach it from then on (reach, see HostLine) and the user Claude runs as there, or not.
export type RemotePairing = { kind: 'paired'; reach: string; user?: string } | Exclude<PairingOutcome, { kind: 'paired' }>;

export class RemoteHost {
  private readonly request: PairingRequest;
  private readonly folder: string;

  // The host that request names, for the app whose files are in its data folder (folder).
  constructor(request: PairingRequest, folder: string) {
    this.request = request;
    this.folder = folder;
  }

  // What's at the address and port now. signal ends the look.
  look(signal: AbortSignal): Promise<PortAnswer> {
    return PortProbe.run(this.request, signal);
  }

  // Tries to pair with the host server there, once, and trusts its host key once it has
  // proved the code. signal ends the attempt, as dropped.
  async pair(signal: AbortSignal): Promise<RemotePairing> {
    let appKey: string;
    try {
      appKey = await AppKey.publicKey(this.folder);
    } catch (error) {
      return { kind: 'failed', problem: SetupProblems.ofKey(error) };
    }
    signal.throwIfAborted();
    const knownHosts = path.join(AppKey.folderIn(this.folder), `known_hosts.pairing-${crypto.randomUUID()}`);
    const attempt = new PairingAttempt(this.folder, appKey, this.request, knownHosts);
    signal.addEventListener('abort', attempt.stop, { once: true });
    const outcome = await attempt.result();
    signal.removeEventListener('abort', attempt.stop);
    await fs.promises.rm(knownHosts, { force: true });
    if (outcome.kind !== 'paired') return outcome;
    return this.trust(outcome.hostKey, outcome.user);
  }

  // Trusts the host key (hostKey) from now on, and gives the line that reaches the host, where
  // Claude runs as user, or says what kept the app from saving the key.
  private async trust(hostKey: string, user: string | undefined): Promise<RemotePairing> {
    const { address, port } = this.request;
    const target = { kind: 'ssh' as const, user: Ssh.USER, addresses: [{ host: address, port }], hostKey };
    try {
      await KnownHosts.pin(this.folder, target);
    } catch (error) {
      return { kind: 'failed', problem: SetupProblems.ofKeeping(error) };
    }
    return { kind: 'paired', reach: HostLine.lineOf(target), user };
  }
}
