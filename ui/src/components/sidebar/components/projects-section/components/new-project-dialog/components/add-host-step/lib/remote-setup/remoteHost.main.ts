// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: another computer, at the address and port you gave Add a container, which the
// app looks for its container on, and pairs with it, over SSH (see RemoteSetup). Paired with
// the container, the app trusts the key it proved, and it alone there, from then on
// (AppKey.pin).
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { AppKey } from '../../../../../../../../../../lib/appKey.main.ts';
import type { HostProblem, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../../lib/hostLine.ts';
import { ContainerProblems } from '../containerProblems.main.ts';
import { PairingAttempt, type PairingOutcome } from './pairingAttempt.main.ts';

// What the app finds at a computer's address and port: something that takes connections
// there; the computer, which takes none on that port; no answer at all; or that the network
// knows no computer by that name.
export type PortAnswer = 'open' | 'closed' | 'none' | 'unknown-name';

// How pairing with a container went (see PairingOutcome): paired, with the line that says
// how to reach it from then on (reach, see HostLine), or not.
export type RemotePairing = { kind: 'paired'; reach: string } | Exclude<PairingOutcome, { kind: 'paired' }>;

export class RemoteHost {
  // How long the computer has to answer, in ms.
  private static readonly ANSWER_MS = 3000;

  // A pairing code, as the app makes it (see ContainerCommand): 16 random bytes, in hex.
  private static readonly CODE = /^[0-9a-f]{32}$/;

  private readonly request: PairingRequest;
  private readonly folder: string;

  // The computer request names, for the app whose files are in its data folder (folder).
  constructor(request: PairingRequest, folder: string) {
    this.request = request;
    this.folder = folder;
  }

  // value, as the page sent it, as a pairing request: an address the app takes, a port,
  // and a code; or null when it isn't one, as what the page sends can't be trusted.
  static requestOf(value: unknown): PairingRequest | null {
    if (!value || typeof value !== 'object' || !('address' in value) || !('port' in value) || !('code' in value)) return null;
    const { address, port, code } = value;
    if (typeof address !== 'string' || typeof port !== 'number' || typeof code !== 'string') return null;
    const host = HostLine.hostOf(address);
    if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !RemoteHost.CODE.test(code)) return null;
    return { address: host, port, code };
  }

  // What's at the address and port now. signal ends the look.
  async look(signal: AbortSignal): Promise<PortAnswer> {
    const answered = Promise.withResolvers<PortAnswer>();
    const socket = net.connect({ host: this.request.address, port: this.request.port, signal });
    socket.setTimeout(RemoteHost.ANSWER_MS, () => answered.resolve('none'));
    socket.once('connect', () => answered.resolve('open'));
    socket.on('error', (error: NodeJS.ErrnoException) => answered.resolve(RemoteHost.answerOf(error.code)));
    try {
      return await answered.promise;
    } finally {
      socket.destroy();
    }
  }

  // Tries to pair with the container there, once, and trusts its key once it has proved the
  // code. signal ends the try, as dropped.
  async pair(signal: AbortSignal): Promise<RemotePairing> {
    let appKey: string;
    try {
      appKey = await AppKey.publicKey(this.folder);
    } catch (error) {
      return { kind: 'failed', problem: ContainerProblems.ofKey(error) };
    }
    signal.throwIfAborted();
    const knownHosts = path.join(AppKey.folderIn(this.folder), `known_hosts.pairing-${crypto.randomUUID()}`);
    const attempt = new PairingAttempt(this.folder, appKey, this.request, knownHosts);
    signal.addEventListener('abort', attempt.stop, { once: true });
    const outcome = await attempt.result();
    signal.removeEventListener('abort', attempt.stop);
    await fs.promises.rm(knownHosts, { force: true });
    if (outcome.kind !== 'paired') return outcome;
    return this.trust(outcome.hostKey);
  }

  // Trusts the container's key (hostKey) from now on, and gives the line that reaches it, or
  // says what kept the app from writing the key down.
  private async trust(hostKey: string): Promise<{ kind: 'paired'; reach: string } | { kind: 'failed'; problem: HostProblem }> {
    const { address, port } = this.request;
    const target = { kind: 'ssh' as const, user: PairingAttempt.USER, addresses: [{ host: address, port }], hostKey };
    try {
      await AppKey.pin(this.folder, target);
    } catch (error) {
      return { kind: 'failed', problem: ContainerProblems.ofKeeping(error) };
    }
    return { kind: 'paired', reach: HostLine.lineOf(target) };
  }

  // What an error connecting to the computer, by its code, says is there.
  private static answerOf(code: string | undefined): PortAnswer {
    if (code === 'ECONNREFUSED') return 'closed';
    return code === 'ENOTFOUND' || code === 'EAI_AGAIN' ? 'unknown-name' : 'none';
  }
}
