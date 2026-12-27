// A mock of a remote host, for the tests of RemoteSetup, which answers each look at it, and
// each attempt at reconnecting to it or pairing with it, as the test says, and keeps when it
// was asked each, in order.
import type { ConnectOutcome } from './connect-outcome/connectOutcome.main.ts';
import { DroppedOutcome } from './connect-outcome/droppedOutcome.main.ts';
import { PairedOutcome } from './connect-outcome/pairedOutcome.main.ts';
import { UnknownHostOutcome } from './connect-outcome/unknownHostOutcome.main.ts';
import { NoAnswer } from './port-answer/noAnswer.main.ts';
import { OpenPort } from './port-answer/openPort.main.ts';
import type { PortAnswer } from './port-answer/portAnswer.main.ts';
import type { SetupHost } from './SetupHost.main.ts';

export class ScriptedHost implements SetupHost {
  // When it was looked at, reconnected to and paired with, as Date.now() had it, in order.
  readonly lookedAt: number[] = [];
  readonly reconnectedAt: number[] = [];
  readonly pairedAt: number[] = [];
  // What it answers each time, in turn: the last answer stands for every one after it. The app
  // hasn't paired with it before, unless the test says so.
  looks: PortAnswer[] = [new OpenPort()];
  reconnections: ConnectOutcome[] = [new UnknownHostOutcome()];
  pairings: ConnectOutcome[] = [new PairedOutcome('claude@my-pc:2222 ssh-ed25519 AAAA', 'claude')];

  async look(_signal: AbortSignal) {
    this.lookedAt.push(Date.now());
    return ScriptedHost.next(this.looks) ?? new NoAnswer();
  }

  async reconnect(_signal: AbortSignal) {
    this.reconnectedAt.push(Date.now());
    return ScriptedHost.next(this.reconnections) ?? new DroppedOutcome();
  }

  async pair(_signal: AbortSignal) {
    this.pairedAt.push(Date.now());
    return ScriptedHost.next(this.pairings) ?? new DroppedOutcome();
  }

  // How long after each attempt at pairing the next one came, in ms.
  betweenPairings() {
    return this.pairedAt.slice(1).map((at, index) => at - (this.pairedAt[index] ?? at));
  }

  // The next of answers, or the last again once it's the only one left.
  private static next<Answer>(answers: Answer[]) {
    return answers.length > 1 ? answers.shift() : answers[0];
  }
}
