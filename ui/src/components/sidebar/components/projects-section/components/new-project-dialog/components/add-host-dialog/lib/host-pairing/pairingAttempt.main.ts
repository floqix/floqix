// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one try at pairing with a new host, over one ssh session (see HostPairing).
// ssh signs in with the app's key, trusting the key the host shows, which it writes to a
// known_hosts file of the try's own (knownHosts); the try says hello, as the app does to
// any host server, and asks the host server to prove the pairing code the app's snippet
// piped it (see host/src/pairing.ts), for a nonce of the try's own. It ends with how that
// went (PairingOutcome): paired, with the host's key, once the proof matches the key ssh
// was shown; failed, with what went wrong, when trying again can't help; old, when the
// host's container has no pairing, as one from before pairing hasn't; or again, when the
// host may still be on its way, as when setup hasn't let the app's key in yet.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import type { HostCheckProblem, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import { HostServerConnection } from '../../../../../../../../../../lib/hostServerConnection.main.ts';
import { Ssh } from '../../../../../../../../../../lib/ssh.main.ts';
import { HostCheck } from '../host-check/hostCheck.main.ts';

// How a try at pairing ended (see the top of this file).
export type PairingOutcome = { kind: 'paired'; hostKey: string } | { kind: 'failed'; problem: HostCheckProblem } | { kind: 'old' } | { kind: 'again' };

export class PairingAttempt {
  // The user the app signs in as, in every host's container.
  static readonly USER = 'claude';

  private readonly request: PairingRequest;
  private readonly knownHosts: string;
  private readonly nonce = crypto.randomBytes(16).toString('hex');
  private readonly child: ChildProcessWithoutNullStreams;
  private readonly ending = Promise.withResolvers<PairingOutcome>();
  private stdout = '';
  private stderr = '';
  private ended = false;

  // Starts a try at pairing with the host request names, with the code it holds, signing
  // in with the app's key, whose public key is appKey, from the app's data folder
  // (folder), keeping the key the host shows in knownHosts, emptied first.
  constructor(folder: string, appKey: string, request: PairingRequest, knownHosts: string) {
    this.request = request;
    this.knownHosts = knownHosts;
    fs.rmSync(knownHosts, { force: true });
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
    this.child.once('error', (error: NodeJS.ErrnoException) => this.end({ kind: 'failed', problem: HostCheck.startProblem('ssh', error) }));
    this.child.once('close', () => this.end(this.signInOutcome()));
    // What's written can't arrive when ssh has already ended, which close says.
    this.child.stdin.on('error', () => {});
    const hello = { id: 1, method: 'hello', params: { protocol: HostServerConnection.PROTOCOL_VERSION } };
    const pair = { id: 2, method: 'pair', params: { key: appKey, nonce: this.nonce } };
    this.child.stdin.write(`${JSON.stringify(hello)}\n${JSON.stringify(pair)}\n`);
  }

  // The proof (see host/src/pairing.ts) that a host knows code, for nonce and its key
  // (hostKey, as "ssh-ed25519 AAAA…"): an HMAC-SHA256 of the nonce and the key, a line
  // each, keyed with the code, in hex.
  static proofOf(code: string, nonce: string, hostKey: string) {
    return crypto.createHmac('sha256', code).update(`${nonce}\n${hostKey}`).digest('hex');
  }

  // Whether proof, as a host sent it, is the proof of code for nonce and hostKey, compared
  // in a time that doesn't tell how much of it matched.
  static proves(proof: unknown, code: string, nonce: string, hostKey: string) {
    if (typeof proof !== 'string') return false;
    const expected = Buffer.from(PairingAttempt.proofOf(code, nonce, hostKey));
    const given = Buffer.from(proof);
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  }

  // The host's key in the text of a known_hosts file that ssh wrote (text), as
  // "ssh-ed25519 AAAA…", or null when it holds none.
  static hostKeyIn(text: string) {
    const [, type, base64] = text.split('\n').find((line) => line.trim())?.trim().split(/\s+/) ?? [];
    return type && base64 ? `${type} ${base64}` : null;
  }

  // What the try ended with, once it has.
  result() {
    return this.ending.promise;
  }

  // Ends the try, as when its check is stopped, which then ends as again.
  stop() {
    this.end({ kind: 'again' });
  }

  // The host server has answered both requests, hello and pair, a line each.
  private answered() {
    const [hello = '', pair = ''] = this.stdout.split('\n');
    const helloProblem = HostCheck.helloProblem(this.request.address, hello);
    if (helloProblem) return this.end({ kind: 'failed', problem: helloProblem });
    this.end(this.pairOutcome(pair));
  }

  // How the try went, by the host server's answer to pair (line).
  private pairOutcome(line: string): PairingOutcome {
    let answer: unknown;
    try {
      answer = JSON.parse(line);
    } catch {
      return { kind: 'again' };
    }
    if (answer && typeof answer === 'object' && 'result' in answer && answer.result && typeof answer.result === 'object' && 'proof' in answer.result) {
      return this.provenOutcome(answer.result.proof);
    }
    const said = JSON.stringify(answer);
    if (said.includes('no request called pair')) return { kind: 'old' };
    if (said.includes('has lapsed')) {
      return { kind: 'failed', problem: { what: 'The code in the snippet has lapsed.', fix: 'Close Add a container and open it again, then run its new snippet on the computer.' } };
    }
    return { kind: 'again' };
  }

  // How the try went, by the proof the host sent (proof), checked against the key ssh was
  // shown: paired when it matches, and failed when it doesn't, as something answering in
  // the host's place can't make it.
  private provenOutcome(proof: unknown): PairingOutcome {
    let shown: string | null = null;
    try {
      shown = PairingAttempt.hostKeyIn(fs.readFileSync(this.knownHosts, 'utf8'));
    } catch {
      shown = null;
    }
    if (shown && PairingAttempt.proves(proof, this.request.code, this.nonce, shown)) return { kind: 'paired', hostKey: shown };
    return {
      kind: 'failed',
      problem: {
        what: `What answered at ${this.request.address} on port ${this.request.port} isn't the host the snippet set up.`,
        fix: 'Check the address and the port, then run the snippet on that computer again.',
      },
    };
  }

  // How the try went when ssh ended before the host server answered: failed when the
  // address is a name the network doesn't know, and again otherwise, as when the app's key
  // isn't let in yet, or the host's SSH server isn't taking connections yet.
  private signInOutcome(): PairingOutcome {
    if (this.stderr.toLowerCase().includes('could not resolve hostname')) {
      return { kind: 'failed', problem: HostCheck.reachProblem(this.request.address, 'ENOTFOUND', this.request.port) };
    }
    return { kind: 'again' };
  }

  // Ends the try with outcome, unless it has ended already, and lets go of ssh.
  private end(outcome: PairingOutcome) {
    if (this.ended) return;
    this.ended = true;
    this.child.kill();
    this.ending.resolve(outcome);
  }
}
