// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one try at pairing with the app's container on another computer, over one ssh
// session (see RemoteHost). ssh signs in with the app's key, trusting the key the container
// shows, which it writes to a known_hosts file of the try's own (knownHosts); the try says
// hello, as the app does to any host server, and asks the host server to prove the pairing
// code that the command the app gave you piped it (see host/src/pairing.ts), for a nonce of
// the try's own. It ends with how that went (PairingOutcome).
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import type { HostProblem, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import { HostServerConnection } from '../../../../../../../../../../lib/hostServerConnection.main.ts';
import { Ssh } from '../../../../../../../../../../lib/ssh.main.ts';
import { ContainerProblems } from '../containerProblems.main.ts';

// How a try at pairing ended:
// - 'paired': the container proved the code, with a proof tied to the key it showed
//   (hostKey), which nothing in its place could have made.
// - 'dropped': the connection ended before anything answered, as when the container has
//   only just started, and its SSH server isn't up yet.
// - 'turned-away': something answered, but it hasn't let the app in, or doesn't know the
//   code, as when the command hasn't run there yet: another SSH server, or a container
//   that's there from before.
// - 'lapsed': the container kept the code for as long as it does, so it proves it no more.
// - 'failed': something is wrong that trying again won't change (problem).
export type PairingOutcome =
  | { kind: 'paired'; hostKey: string }
  | { kind: 'dropped' | 'turned-away' | 'lapsed' }
  | { kind: 'failed'; problem: HostProblem };

export class PairingAttempt {
  // The user the app signs in as, in every container.
  static readonly USER = 'claude';

  // How long a try may take, in ms, as something that isn't an SSH server may take the
  // connection and say nothing.
  private static readonly LONGEST_MS = 20_000;

  private readonly request: PairingRequest;
  private readonly knownHosts: string;
  private readonly nonce = crypto.randomBytes(16).toString('hex');
  private readonly child: ChildProcessWithoutNullStreams;
  private readonly ending = Promise.withResolvers<PairingOutcome>();
  private readonly late: ReturnType<typeof setTimeout>;
  private stdout = '';
  private stderr = '';

  // Starts a try at pairing with the container request names, with the code it holds,
  // signing in with the app's key, whose public key is appKey, from the app's data folder
  // (folder), and keeping the key the container shows in knownHosts, which isn't there yet.
  constructor(folder: string, appKey: string, request: PairingRequest, knownHosts: string) {
    this.request = request;
    this.knownHosts = knownHosts;
    this.child = Ssh.pair(folder, knownHosts, PairingAttempt.USER, request.address, request.port);
    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (chunk: string) => {
      this.stdout += chunk;
      if (this.stdout.split('\n').length > 2) this.answered();
    });
    this.child.stderr.setEncoding('utf8');
    this.child.stderr.on('data', (chunk: string) => {
      this.stderr += chunk;
    });
    this.child.once('error', (error) => this.end({ kind: 'failed', problem: ContainerProblems.ofSsh(error) }));
    this.child.once('close', () => this.end({ kind: PairingAttempt.wasTurnedAway(this.stderr) ? 'turned-away' : 'dropped' }));
    this.late = setTimeout(() => this.stop(), PairingAttempt.LONGEST_MS);
    // What's written can't arrive when ssh has already ended, which close says.
    this.child.stdin.on('error', () => {});
    const hello = { id: 1, method: 'hello', params: { protocol: HostServerConnection.PROTOCOL_VERSION } };
    const pair = { id: 2, method: 'pair', params: { key: appKey, nonce: this.nonce } };
    this.child.stdin.write(`${JSON.stringify(hello)}\n${JSON.stringify(pair)}\n`);
  }

  // The proof (see host/src/pairing.ts) that a container knows code, for nonce and its key
  // (hostKey, as "ssh-ed25519 AAAA…"): an HMAC-SHA256 of the nonce and the key, a line
  // each, keyed with the code, in hex.
  static proofOf(code: string, nonce: string, hostKey: string) {
    return crypto.createHmac('sha256', code).update(`${nonce}\n${hostKey}`).digest('hex');
  }

  // Whether proof, as a container sent it, is the proof of code for nonce and hostKey,
  // compared in a time that doesn't tell how much of it matched.
  static proves(proof: unknown, code: string, nonce: string, hostKey: string) {
    if (typeof proof !== 'string') return false;
    const expected = Buffer.from(PairingAttempt.proofOf(code, nonce, hostKey));
    const given = Buffer.from(proof);
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  }

  // The container's key in the text of a known_hosts file that ssh wrote (text), as
  // "ssh-ed25519 AAAA…", or null when it holds none.
  static hostKeyIn(text: string) {
    const [, type, base64] = text.split('\n').find((line) => line.trim())?.trim().split(/\s+/) ?? [];
    return type && base64 ? `${type} ${base64}` : null;
  }

  // Whether ssh, which ended saying said, was turned away by an SSH server that doesn't let
  // the app's key in.
  static wasTurnedAway(said: string) {
    return said.toLowerCase().includes('permission denied');
  }

  // How the try goes on, by the host server's answer to pair (line), when it isn't a proof:
  // it kept the code too long, or it has none for this app, or it's from before pairing,
  // and the command puts a newer one in its place.
  static withoutProof(line: string): PairingOutcome {
    return { kind: line.includes('has lapsed') ? 'lapsed' : 'turned-away' };
  }

  // What the try ended with, once it has.
  result() {
    return this.ending.promise;
  }

  // Ends the try, as dropped.
  readonly stop = () => {
    this.end({ kind: 'dropped' });
  };

  // The host server has answered both requests, hello and pair, a line each.
  private answered() {
    const [hello = '', pair = ''] = this.stdout.split('\n');
    if (ContainerProblems.isNewer(hello)) return this.end({ kind: 'failed', problem: ContainerProblems.newer(this.request.address) });
    const hostKey = this.provenKey(pair);
    this.end(hostKey ? { kind: 'paired', hostKey } : PairingAttempt.withoutProof(pair));
  }

  // The key the container showed ssh, when the host server's answer to pair (line) proves
  // the code for it, or null when it doesn't.
  private provenKey(line: string) {
    const proof = PairingAttempt.proofIn(line);
    const shown = proof === undefined ? null : this.keyShown();
    return shown && PairingAttempt.proves(proof, this.request.code, this.nonce, shown) ? shown : null;
  }

  // The proof in the host server's answer to pair (line), or undefined when it has none.
  private static proofIn(line: string): unknown {
    try {
      const answer: unknown = JSON.parse(line);
      const result = answer && typeof answer === 'object' && 'result' in answer ? answer.result : undefined;
      return result && typeof result === 'object' && 'proof' in result ? result.proof : undefined;
    } catch {
      return undefined;
    }
  }

  // The key the container showed ssh, which wrote it down before it signed in, or null when
  // it can't be read.
  private keyShown() {
    try {
      return PairingAttempt.hostKeyIn(fs.readFileSync(this.knownHosts, 'utf8'));
    } catch {
      return null;
    }
  }

  // Ends the try with outcome, unless it has ended already, and lets go of ssh.
  private end(outcome: PairingOutcome) {
    clearTimeout(this.late);
    this.child.kill();
    this.ending.resolve(outcome);
  }
}
