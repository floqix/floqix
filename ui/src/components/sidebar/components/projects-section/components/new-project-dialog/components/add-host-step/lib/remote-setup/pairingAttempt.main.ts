// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one attempt at pairing with the app's container on a remote host, over one ssh
// session (see RemoteHost). ssh logs in with the app's key, trusting the host key the
// container shows, which it writes to a known_hosts file of the attempt's own (knownHosts);
// the attempt says hello, as the app does to any host server, and asks the host server to
// prove the pairing code that the command the app gave you piped it (see
// host/src/pairing.ts), for a nonce of the attempt's own. It ends with how that went
// (PairingOutcome).
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import type { HostProblem, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import { HostServerConnection } from '../../../../../../../../../../lib/hostServerConnection.main.ts';
import { Ssh } from '../../../../../../../../../../lib/ssh.main.ts';
import { WrongHostKind } from '../../../../../../../../../../lib/wrongHostKind.main.ts';
import { ContainerProblems } from '../containerProblems.main.ts';

// How an attempt at pairing ended:
// - 'paired': the container proved the code, with a proof tied to the key it showed
//   (hostKey), which nothing in its place could have made.
// - 'dropped': the connection ended before anything answered, as when the container has
//   only just started, and its SSH server isn't up yet.
// - 'refused': something answered, but it hasn't authorized the app's key, or doesn't know
//   the code, as when the command hasn't run there yet: another SSH server, or a container
//   that's there from before.
// - 'code-expired': the container no longer proves the code, as it kept it for 15 minutes.
// - 'failed': something is wrong that trying again won't change (problem).
export type PairingOutcome =
  | { kind: 'paired'; hostKey: string }
  | { kind: 'dropped' | 'refused' | 'code-expired' }
  | { kind: 'failed'; problem: HostProblem };

export class PairingAttempt {
  // How long an attempt may take, in ms, as something that isn't an SSH server may accept
  // the connection and say nothing.
  private static readonly LONGEST_MS = 20_000;

  private readonly request: PairingRequest;
  private readonly knownHosts: string;
  private readonly nonce = crypto.randomBytes(16).toString('hex');
  private readonly child: ChildProcessWithoutNullStreams;
  private readonly ending = Promise.withResolvers<PairingOutcome>();
  private readonly late: ReturnType<typeof setTimeout>;
  private stdout = '';
  private stderr = '';

  // Starts an attempt at pairing with the container request names, with the code it holds,
  // logging in with the app's key, whose public key is appKey, from the app's data folder
  // (folder), and keeping the host key the container shows in knownHosts, which isn't there
  // yet.
  constructor(folder: string, appKey: string, request: PairingRequest, knownHosts: string) {
    this.request = request;
    this.knownHosts = knownHosts;
    this.child = Ssh.pair(folder, knownHosts, Ssh.USER, request.address, request.port);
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
    this.child.once('close', () => this.end({ kind: PairingAttempt.wasRefused(this.stderr) ? 'refused' : 'dropped' }));
    this.late = setTimeout(() => this.stop(), PairingAttempt.LONGEST_MS);
    // What's written can't arrive when ssh has already ended, which close says.
    this.child.stdin.on('error', () => {});
    const hello = { id: 1, method: 'hello', params: { protocol: HostServerConnection.PROTOCOL_VERSION, kind: 'container' } };
    const pair = { id: 2, method: 'pair', params: { key: appKey, nonce: this.nonce } };
    this.child.stdin.write(`${JSON.stringify(hello)}\n${JSON.stringify(pair)}\n`);
  }

  // The proof (see host/src/pairing.ts) that a container knows code, for nonce and its host
  // key (hostKey, as "ssh-ed25519 AAAA…"): an HMAC-SHA256 of the nonce and the key, a line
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

  // The container's host key in the text of a known_hosts file that ssh wrote (text), as
  // "ssh-ed25519 AAAA…", or null when it holds none.
  static hostKeyIn(text: string) {
    const [, type, base64] = text.split('\n').find((line) => line.trim())?.trim().split(/\s+/) ?? [];
    return type && base64 ? `${type} ${base64}` : null;
  }

  // Whether ssh, which ended saying said, was refused by an SSH server that hasn't
  // authorized the app's key.
  static wasRefused(said: string) {
    return said.toLowerCase().includes('permission denied');
  }

  // How the attempt ends, by the host server's answer to pair (line), when it isn't a
  // proof: the code has expired, or the container has none for this app, or it's from
  // before pairing, and the command puts a newer one in its place.
  static withoutProof(line: string): PairingOutcome {
    return { kind: line.includes('has expired') ? 'code-expired' : 'refused' };
  }

  // What the attempt ended with, once it has.
  result() {
    return this.ending.promise;
  }

  // Ends the attempt, as dropped.
  readonly stop = () => {
    this.end({ kind: 'dropped' });
  };

  // The host server has answered both requests, hello and pair, a line each.
  private answered() {
    const [hello = '', pair = ''] = this.stdout.split('\n');
    if (WrongHostKind.isSshHost(hello)) return this.end({ kind: 'failed', problem: ContainerProblems.sshHost(this.request.address, this.request.port) });
    if (ContainerProblems.isNewer(hello)) return this.end({ kind: 'failed', problem: ContainerProblems.newer(this.request.address) });
    const hostKey = this.provenKey(pair);
    this.end(hostKey ? { kind: 'paired', hostKey } : PairingAttempt.withoutProof(pair));
  }

  // The host key the container showed ssh, when the host server's answer to pair (line)
  // proves the code for it, or null when it doesn't.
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

  // The host key the container showed ssh, which wrote it down before it logged in, or null
  // when it can't be read.
  private keyShown() {
    try {
      return PairingAttempt.hostKeyIn(fs.readFileSync(this.knownHosts, 'utf8'));
    } catch {
      return null;
    }
  }

  // Ends the attempt with outcome, unless it has ended already, and lets go of ssh.
  private end(outcome: PairingOutcome) {
    clearTimeout(this.late);
    this.child.kill();
    this.ending.resolve(outcome);
  }
}
