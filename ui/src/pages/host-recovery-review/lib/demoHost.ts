import { useEffect, useState, useSyncExternalStore } from 'react';
import type { DemoFailure, DemoKind } from './demoScenario';
import { DemoSessionList } from './demoSessionList';
import { DemoWords } from './demoWords';
import type { HostWords } from './interfaces/HostWords';

// What the app knows to be wrong on the host, the first of: it can't reach it, what runs Claude
// there has stopped, or Claude isn't signed in there.
export type DemoProblem = 'unreachable' | 'stopped' | 'signed-out';

// What the app is doing about it: connecting; starting or restarting what runs Claude there;
// installing Claude Code again; waiting for you to sign in in your browser; or signing Claude in
// once you have.
export type DemoActivity = 'connecting' | 'starting' | 'restarting' | 'installing' | 'browser' | 'finishing';

// The host of a demo, which has failed, and does what a real one would as you put it right: it
// keeps what's really wrong there apart from what the app knows, so a repair that doesn't touch
// the cause changes nothing. A restart, for one, undoes what kept Claude from signing in in a
// container, as Docker writes its hosts file again, but doesn't sign it in, and does nothing for
// an SSH host's own network. What would happen in your browser, or on the host, a timer or a
// button of the demo does (see fixOutside).
export class DemoHost {
  // The account Claude is signed in as once you've signed it in, and what the host runs.
  static readonly ACCOUNT = 'you@example.com';
  static readonly SERVER_VERSION = '1.6.7';
  static readonly CLAUDE_VERSION = '2.1.357';

  private static readonly CONNECT_MS = 1100;
  private static readonly RESTART_MS = 2000;
  private static readonly BROWSER_MS = 2200;
  private static readonly FINISH_MS = 900;
  // How long Claude takes to answer, for each session ahead of it, and to be rejected.
  private static readonly ANSWER_MS = 2400;
  private static readonly REJECT_MS = 900;

  readonly words: HostWords;
  // Whether the app can restart what runs Claude there, which it needs a new request for.
  private readonly canRestart: boolean;
  // Whether Claude ended there while the app couldn't reach it.
  private readonly endedMeanwhile: boolean;

  // What's really so there.
  private answers: boolean;
  private runs: boolean;
  private signedIn: boolean;
  private reachesSignIn: boolean;

  // What the app has of it.
  private seen: 'connected' | 'unreachable' | 'stopped';
  private underWay: DemoActivity | undefined;
  private signInFailedNow = false;
  private list: DemoSessionList;

  // What ends what's under way, and Claude's answer in each session, by its ID.
  private timer: number | undefined;
  private readonly answersDue = new Map<number, number>();
  private readonly listeners = new Set<() => void>();
  private version = 0;

  private constructor(failure: DemoFailure, kind: DemoKind, canRestart: boolean) {
    this.words = DemoWords.of(kind);
    this.canRestart = canRestart;
    this.endedMeanwhile = failure === 'stopped' || kind === 'local';
    this.answers = failure !== 'unreachable';
    this.runs = failure !== 'stopped' && !(failure === 'unreachable' && kind === 'local');
    this.signedIn = failure === 'stopped' || failure === 'unreachable';
    this.reachesSignIn = failure !== 'sign-in-fails';
    this.seen = failure === 'stopped' || failure === 'unreachable' ? failure : 'connected';
    this.list = DemoSessionList.start(failure);
  }

  // The host of the demo that calls it, made once for it, which draws the demo again each time
  // something changes there.
  static useDemoHost(failure: DemoFailure, kind: DemoKind, canRestart: boolean) {
    const [host] = useState(() => new DemoHost(failure, kind, canRestart));
    useSyncExternalStore(host.subscribe, host.getVersion);
    useEffect(() => () => host.stopTimers(), [host]);
    return host;
  }

  problem(): DemoProblem | undefined {
    if (this.seen !== 'connected') return this.seen;
    return this.signedIn ? undefined : 'signed-out';
  }

  activity() {
    return this.underWay;
  }

  // Whether the app can't reach the host now, so nothing can be sent.
  isOffline() {
    return this.seen !== 'connected' || this.underWay === 'restarting';
  }

  // Whether Claude couldn't be signed in there, the last time you tried.
  signInFailed() {
    return this.signInFailedNow;
  }

  // Whether restarting what runs Claude there can undo what keeps it from signing in.
  restartHelpsSignIn() {
    return this.words.signInFix === undefined;
  }

  sessions() {
    return this.list;
  }

  // What's left to do outside the app, in the words of the button that does it in the demo.
  outside(): string | undefined {
    if (this.underWay) return undefined;
    if (this.seen === 'unreachable' && !this.answers) return this.words.unreachableFixed;
    if (this.seen === 'stopped' && !this.runs && this.words.startCommand) return 'the command has run there';
    if (!this.signInFailedNow || this.reachesSignIn) return undefined;
    if (!this.restartHelpsSignIn()) return this.words.signInFixed;
    return this.canRestart ? undefined : 'the command has run there';
  }

  // Tries to reach the host, again if the app has.
  readonly connect = () => {
    if (this.underWay) return;
    this.begin('connecting', DemoHost.CONNECT_MS, () => {
      if (this.answers && this.runs) this.reached();
    });
  };

  // Starts the container on the local machine, which the app does itself.
  readonly start = () => {
    if (this.underWay) return;
    this.begin('starting', DemoHost.RESTART_MS, () => {
      this.runs = true;
      this.reached();
    });
  };

  // Restarts what runs Claude there, which ends Claude in each session.
  readonly restart = () => {
    if (this.underWay) return;
    this.stopAnswers();
    this.list = this.list.interrupted();
    this.begin('restarting', DemoHost.RESTART_MS, () => {
      if (this.restartHelpsSignIn()) this.reachesSignIn = true;
      this.signInFailedNow = false;
      this.runs = true;
      this.seen = 'connected';
    });
  };

  readonly reinstall = () => {
    if (this.underWay) return;
    this.begin('installing', DemoHost.RESTART_MS, () => {});
  };

  // Opens Claude's page, again if it's open, and signs Claude in once you've signed in there.
  readonly signIn = () => {
    if (this.underWay && this.underWay !== 'browser') return;
    this.signInFailedNow = false;
    this.begin('browser', DemoHost.BROWSER_MS, () => this.begin('finishing', DemoHost.FINISH_MS, () => this.signInEnded()));
  };

  // Does what's left to do outside the app (see outside), after which the app goes on.
  readonly fixOutside = () => {
    if (this.seen !== 'connected') {
      this.answers = true;
      this.runs = true;
      this.connect();
    } else if (this.restartHelpsSignIn()) {
      this.restart();
    } else {
      this.reachesSignIn = true;
      this.changed();
    }
  };

  readonly continueAll = () => {
    this.goOn(this.list.continued());
  };

  // Sends text in the session whose ID is id, or without any, asks Claude to continue there.
  send(id: number, text?: string) {
    this.goOn(this.list.asked(id, text));
  }

  markRead(id: number) {
    this.list = this.list.read(id);
    this.changed();
  }

  // Has the command that Claude still runs end soon, for a restart that waits for it.
  readonly finishWork = () => {
    for (const { id } of this.list.working()) this.answerIn(id, DemoHost.ANSWER_MS);
  };

  // Once the app has reached the host: Claude was cut off there if it ended meanwhile, and
  // otherwise it worked on, so some of the sessions are done.
  private reached() {
    if (this.seen === 'connected') return;
    this.seen = 'connected';
    if (this.endedMeanwhile) {
      this.list = this.list.interrupted();
      return;
    }
    this.list = this.list.answered(1).answered(2);
    this.finishRest();
  }

  private signInEnded() {
    if (!this.reachesSignIn) {
      this.signInFailedNow = true;
      return;
    }
    this.signedIn = true;
    this.goOn(this.list.sentAgain());
    this.finishRest();
  }

  // The sessions as next, in which those that weren't working before have their answers come.
  private goOn(next: DemoSessionList) {
    const before = new Set(this.list.working().map(({ id }) => id));
    this.list = next;
    next
      .working()
      .filter(({ id }) => !before.has(id))
      .forEach(({ id }, index) => this.answerIn(id, this.signedIn ? DemoHost.ANSWER_MS * (index + 1) : DemoHost.REJECT_MS));
    this.changed();
  }

  // Has every session Claude works in done in time, now that nothing stops it.
  private finishRest() {
    const rest = this.list.working().filter(({ id }) => !this.answersDue.has(id));
    rest.forEach(({ id }, index) => this.answerIn(id, DemoHost.ANSWER_MS * (index + 3)));
  }

  private answerIn(id: number, ms: number) {
    clearTimeout(this.answersDue.get(id));
    const due = setTimeout(() => {
      this.answersDue.delete(id);
      this.list = this.signedIn ? this.list.answered(id) : this.list.rejected(id);
      this.changed();
    }, ms);
    this.answersDue.set(id, due);
  }

  // Has activity under way for ms, and then done, unless that begins another.
  private begin(activity: DemoActivity, ms: number, done: () => void) {
    clearTimeout(this.timer);
    this.underWay = activity;
    this.timer = setTimeout(() => {
      this.underWay = undefined;
      done();
      this.changed();
    }, ms);
    this.changed();
  }

  private stopAnswers() {
    for (const due of this.answersDue.values()) clearTimeout(due);
    this.answersDue.clear();
  }

  private stopTimers() {
    clearTimeout(this.timer);
    this.stopAnswers();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getVersion = () => this.version;

  private changed() {
    this.version++;
    for (const listener of this.listeners) listener();
  }
}
