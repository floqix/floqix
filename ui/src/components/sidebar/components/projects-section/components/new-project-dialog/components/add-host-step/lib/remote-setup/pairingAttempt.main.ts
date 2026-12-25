// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one attempt at pairing with the host server that the app's command starts on a
// remote host, in a container or on the host itself, over one ssh session (see RemoteHost).
// ssh logs in with the app's key, trusting the host key it's shown, which it writes to a
// known_hosts file of the attempt's own (knownHosts); the attempt says hello, as the app does
// to any host server, and asks the host server to prove the pairing code that the command
// piped it (see host/src/pairing.ts), for a nonce of the attempt's own. It ends with how that
// went (PairingOutcome).
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import type { HostProblem, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import { HostServerConnection } from '../../../../../../../../../../lib/hostServerConnection.main.ts';
import { Ssh } from '../../../../../../../../../../lib/ssh.main.ts';
import { WrongHostKind } from '../../../../../../../../../../lib/wrongHostKind.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';

// How an attempt at pairing ended:
// - 'paired': the host server proved the code, with a proof tied to the key ssh was shown
//   (hostKey), which nothing in its place could have made. Claude runs there as user, which a
//   container from before it said so leaves out.
// - 'dropped': the connection ended before anything answered, as when the host server has
//   only just started, and its SSH server isn't up yet.
// - 'refused': something answered, but it hasn't authorized the app's key, or doesn't know
//   the code, as when the command hasn't run there yet: another SSH server, or a host server
//   that's there from before.
// - 'code-expired': the host server no longer proves the code, as it kept it for 15 minutes.
// - 'failed': something is wrong that trying again won't change (problem).
export type PairingOutcome =
  | { kind: 'paired'; hostKey: string; user?: string }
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

  // Starts an attempt at pairing with the host that request names, with the code it holds,
  // logging in with the app's key, whose public key is appKey, from the app's data folder
  // (folder), and keeping the host key it shows in knownHosts, which isn't there yet.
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
    this.child.once('error', (error) => this.end({ kind: 'failed', problem: SetupProblems.ofSsh(error) }));
    this.child.once('close', () => this.end({ kind: PairingAttempt.wasRefused(this.stderr) ? 'refused' : 'dropped' }));
    this.late = setTimeout(() => this.stop(), PairingAttempt.LONGEST_MS);
    // What's written can't arrive when ssh has already ended, which close says.
    this.child.stdin.on('error', () => {});
    const hello = { id: 1, method: 'hello', params: { protocol: HostServerConnection.PROTOCOL_VERSION, kind: request.kind } };
    const pair = { id: 2, method: 'pair', params: { key: appKey, nonce: this.nonce } };
    this.child.stdin.write(`${JSON.stringify(hello)}\n${JSON.stringify(pair)}\n`);
  }

  // The proof (see host/src/pairing.ts) that a host server knows code, for nonce and its host
  // key (hostKey, as "ssh-ed25519 AAAA…"): an HMAC-SHA256 of the nonce and the key, a line
  // each, keyed with the code, in hex.
  static proofOf(code: string, nonce: string, hostKey: string) {
    return crypto.createHmac('sha256', code).update(`${nonce}\n${hostKey}`).digest('hex');
  }

  // Whether proof, as a host server sent it, is the proof of code for nonce and hostKey,
  // compared in a time that doesn't tell how much of it matched.
  static proves(proof: unknown, code: string, nonce: string, hostKey: string) {
    if (typeof proof !== 'string') return false;
    const expected = Buffer.from(PairingAttempt.proofOf(code, nonce, hostKey));
    const given = Buffer.from(proof);
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  }

  // The host key in the text of a known_hosts file that ssh wrote (text), as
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
  // proof: the code has expired, or the host server has none for this app, or it's from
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
    const { kind, address, port } = this.request;
    if (WrongHostKind.isSaid(hello)) return this.end({ kind: 'failed', problem: SetupProblems.wrongKind(kind, address, port) });
    if (SetupProblems.isNewer(hello)) return this.end({ kind: 'failed', problem: SetupProblems.newer(kind, address) });
    const { proof, user } = PairingAttempt.answerIn(pair);
    const hostKey = this.provenKey(proof);
    this.end(hostKey ? { kind: 'paired', hostKey, user } : PairingAttempt.withoutProof(pair));
  }

  // The host key ssh was shown, when proof proves the code for it, or null when it doesn't.
  private provenKey(proof: unknown) {
    const shown = proof === undefined ? null : this.keyShown();
    return shown && PairingAttempt.proves(proof, this.request.code, this.nonce, shown) ? shown : null;
  }

  // The proof in the host server's answer to pair (line), and the user Claude runs as there,
  // each left out when it has none.
  static answerIn(line: string): { proof?: unknown; user?: string } {
    try {
      const answer: unknown = JSON.parse(line);
      const result = answer && typeof answer === 'object' && 'result' in answer ? answer.result : undefined;
      if (!result || typeof result !== 'object' || !('proof' in result)) return {};
      return 'user' in result && typeof result.user === 'string' ? { proof: result.proof, user: result.user } : { proof: result.proof };
    } catch {
      return {};
    }
  }

  // The host key ssh was shown, which it wrote down before it logged in, or null when it can't
  // be read.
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
