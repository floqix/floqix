// A mock of a remote host, for the tests of RemoteSetup, which answers each look at it, and
// each attempt at reconnecting to it or pairing with it, as the test says, and keeps when it
// was asked, in order.
import type { PortAnswer } from '../portProbe.main.ts';
import type { RemotePairing, RemoteReconnection } from './remoteHost.main.ts';

export class ScriptedHost {
  readonly asked: { what: 'look' | 'reconnect' | 'pair'; at: number }[] = [];
  // What it answers each time, in turn: the last answer stands for every one after it. The app
  // hasn't paired with it before, unless the test says so.
  looks: PortAnswer[] = ['open'];
  reconnections: RemoteReconnection[] = [{ kind: 'unknown' }];
  pairings: RemotePairing[] = [{ kind: 'paired', reach: 'claude@my-pc:2222 ssh-ed25519 AAAA', user: 'claude' }];

  async look(_signal: AbortSignal) {
    this.asked.push({ what: 'look', at: Date.now() });
    return ScriptedHost.next(this.looks) ?? 'no-answer';
  }

  async reconnect(_signal: AbortSignal) {
    this.asked.push({ what: 'reconnect', at: Date.now() });
    return ScriptedHost.next(this.reconnections) ?? { kind: 'dropped' };
  }

  async pair(_signal: AbortSignal) {
    this.asked.push({ what: 'pair', at: Date.now() });
    return ScriptedHost.next(this.pairings) ?? { kind: 'dropped' };
  }

  // How many times it was asked for what.
  times(what: 'look' | 'reconnect' | 'pair') {
    return this.asked.filter((each) => each.what === what).length;
  }

  // How long after each attempt at pairing the next one came, in ms.
  betweenPairings() {
    const attempts = this.asked.filter((each) => each.what === 'pair').map((each) => each.at);
    return attempts.slice(1).map((at, index) => at - (attempts[index] ?? at));
  }

  // The next of answers, or the last again once it's the only one left.
  private static next<Answer>(answers: Answer[]) {
    return answers.length > 1 ? answers.shift() : answers[0];
  }
}
