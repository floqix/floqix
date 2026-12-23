// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: pairing with a new host, as the Add a host popup's New host does (see
// AddHostDialog), which the app reaches at the address and port it was given, with the
// one-time code its snippet piped the host (see HostSetup), in two steps the page runs
// in turn (see ConnectionCheck), so it can say which is under way:
// - waiting until something takes connections there, as the host's SSH server does once
//   the snippet has started the container and let the app in;
// - pairing there (see PairingAttempt): signing in for the first time, and checking that
//   the host proves the code, for a nonce of the app's own, with a proof tied to the key
//   it showed. Only then does the app pin that key (AppKey.pin), and trust it alone
//   there from then on, and keep the line that says how to reach the host (pairedLine).
// Each step resolves with null once it has passed, or with what went wrong and what to do
// (HostCheckProblem). Neither gives up while the host may still be on its way, as when
// the snippet hasn't run yet, or setup is still pulling the image or letting the key in:
// each tries again every second and a half, until its check is stopped, or for 30
// minutes. Both end at once, though, when the address is a name the network doesn't
// know, which waiting won't change.
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { AppKey } from '../../../../../../../../../../lib/appKey.main.ts';
import type { HostCheckProblem, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../../lib/hostLine.ts';
import { HostCheck } from '../host-check/hostCheck.main.ts';
import { HostCheckStep } from '../hostCheckStep.main.ts';
import { PairingAttempt } from './pairingAttempt.main.ts';

export class HostPairing {
  // How long each step tries for, in ms, and how long it waits between tries.
  private static readonly WAIT_MS = 30 * 60 * 1000;
  private static readonly RETRY_MS = 1500;

  // How long a try to reach the host waits for it to answer, in ms.
  private static readonly ANSWER_MS = 3000;

  // How long the host may keep saying it has no pairing before the check says its
  // container is from an older version, in ms: longer than setup takes to make the
  // container again from a newer image, once it's pulled.
  private static readonly OLD_MS = 60_000;

  // A pairing code, as HostSetup makes it: 16 random bytes, in hex.
  private static readonly CODE = /^[0-9a-f]{32}$/;

  // The key a pretend pairing gives a host (see pretendLine).
  private static readonly PRETEND_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIPretendKeyOfAHostPairedWithMockHosts';

  // The line each check paired with its host, by the check's name, until pairedLine
  // gives it.
  private static readonly paired = new Map<string, string>();

  // Runs the step numbered step of the check named check, which pairs with the host
  // request names, with the app's files in its data folder (folder), and resolves with
  // what went wrong, or null once it has passed (see above).
  static step(check: string, request: PairingRequest, step: number, folder: string): Promise<HostCheckProblem | null> {
    if (step === 0) return HostPairing.waitForHost(check, request);
    if (step === 1) return HostPairing.pair(check, request, folder);
    return Promise.resolve({ what: "The check didn't start.", fix: 'Try again.' });
  }

  // The line that says how to reach the host the check named check paired with, as
  // HostLine reads it, with the key the app pinned, which it gives once, or null.
  static pairedLine(check: string) {
    const line = HostPairing.paired.get(check) ?? null;
    HostPairing.paired.delete(check);
    return line;
  }

  // value, as the page sent it, as a pairing request: an address the app takes, a port,
  // and a code; or null when it isn't one, as what the page sends can't be trusted.
  static requestOf(value: unknown): PairingRequest | null {
    if (!value || typeof value !== 'object' || !('address' in value) || !('port' in value) || !('code' in value)) return null;
    const { address, port, code } = value;
    if (typeof address !== 'string' || typeof port !== 'number' || typeof code !== 'string') return null;
    const host = HostLine.hostOf(address);
    if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !HostPairing.CODE.test(code)) return null;
    return { address: host, port, code };
  }

  // The line a pretend pairing with the host request names gives, as an app started with
  // --mock-hosts pretends to pair (see AddHostDialog.main.ts).
  static pretendLine(request: PairingRequest) {
    return HostLine.lineOf({ kind: 'ssh', user: PairingAttempt.USER, addresses: [{ host: request.address, port: request.port }], hostKey: HostPairing.PRETEND_KEY });
  }

  // The first step: waits until something takes connections at the address and port
  // request names, trying again each time nothing does.
  private static waitForHost(check: string, request: PairingRequest) {
    let socket: net.Socket | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;
    const step = new HostCheckStep(check, HostPairing.WAIT_MS, HostPairing.gaveUp(request), () => {
      done = true;
      clearTimeout(timer);
      socket?.destroy();
    });
    const again = () => {
      socket?.destroy();
      if (!done) timer = setTimeout(tryOnce, HostPairing.RETRY_MS);
    };
    const tryOnce = () => {
      socket = net.connect({ host: request.address, port: request.port });
      socket.setTimeout(HostPairing.ANSWER_MS, again);
      socket.once('connect', () => step.end(null));
      socket.once('error', (error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOTFOUND') step.end(HostCheck.reachProblem(request.address, 'ENOTFOUND', request.port));
        else again();
      });
    };
    tryOnce();
    return step.result();
  }

  // The second step: pairs with the host request names, a try at a time (see
  // PairingAttempt), trying again while the host may still be on its way, and keeps its
  // key once it has proved the code.
  private static async pair(check: string, request: PairingRequest, folder: string) {
    let appKey: string;
    try {
      appKey = await AppKey.publicKey(folder);
    } catch (error) {
      return { what: "This computer couldn't make the app's SSH key.", fix: error instanceof Error ? error.message : 'Try again.' };
    }
    const knownHosts = HostPairing.knownHostsFor(folder, check);
    let attempt: PairingAttempt | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;
    // When the host first said it has no pairing, in this run of answers that say so.
    let oldSince: number | undefined;
    const step = new HostCheckStep(check, HostPairing.WAIT_MS, HostPairing.gaveUp(request), () => {
      done = true;
      clearTimeout(timer);
      attempt?.stop();
      fs.rmSync(knownHosts, { force: true });
    });
    const tryOnce = async () => {
      attempt = new PairingAttempt(folder, appKey, request, knownHosts);
      const outcome = await attempt.result();
      if (done) return;
      if (outcome.kind === 'paired') return step.end(await HostPairing.keep(check, request, outcome.hostKey, folder));
      if (outcome.kind === 'failed') return step.end(outcome.problem);
      oldSince = outcome.kind === 'old' ? (oldSince ?? Date.now()) : undefined;
      if (oldSince !== undefined && Date.now() - oldSince >= HostPairing.OLD_MS) return step.end(HostPairing.oldContainer(request));
      timer = setTimeout(() => void tryOnce(), HostPairing.RETRY_MS);
    };
    void tryOnce();
    return step.result();
  }

  // Pins the key (hostKey) of the host request names, which proved the code, and keeps
  // the line that reaches it for the check named check; or says what kept it from being
  // pinned.
  private static async keep(check: string, request: PairingRequest, hostKey: string, folder: string): Promise<HostCheckProblem | null> {
    const target = { kind: 'ssh' as const, user: PairingAttempt.USER, addresses: [{ host: request.address, port: request.port }], hostKey };
    try {
      await AppKey.pin(folder, target);
    } catch (error) {
      return { what: "The app couldn't keep the container's key.", fix: error instanceof Error ? error.message : 'Try again.' };
    }
    HostPairing.paired.set(check, HostLine.lineOf(target));
    return null;
  }

  // The known_hosts file of the check named check's tries, in the app's ssh folder, in
  // its data folder (folder), named after a hash of the check's name, which the page
  // gives and so can't be trusted in a file's name.
  private static knownHostsFor(folder: string, check: string) {
    return path.join(AppKey.folderIn(folder), `known_hosts.pairing-${crypto.createHash('sha256').update(check).digest('hex').slice(0, 16)}`);
  }

  // What went wrong when nothing paired at the address and port request names in the
  // 30 minutes a step tries for.
  private static gaveUp({ address, port }: PairingRequest): HostCheckProblem {
    return { what: `Nothing answered at ${address} on port ${port} for 30 minutes.`, fix: 'Check that the snippet ran on the computer, and that this one can reach that address and port.' };
  }

  // What went wrong when the host request names kept saying it has no pairing, as a
  // container from before pairing does.
  private static oldContainer({ address }: PairingRequest): HostCheckProblem {
    return { what: `The container at ${address} can't pair: it's from an older version of the app.`, fix: 'Run the snippet on that computer again once a newer image is out.' };
  }
}
