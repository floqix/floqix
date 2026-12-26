import type { SetupStepState } from '@/lib/setupStepStyles';
import type { DemoFailure, DemoKind } from '../demoScenario';
import { DemoSessionList } from './demoSessionList';
import { DemoWords } from '../demoWords';
import type { HostWords } from '../HostWords';

// What has to work for Claude to work there, in the order each needs the one before: the host,
// or Docker on the local machine; what runs Claude there, the container or the host server;
// Claude Code; and its sign-in.
export type CheckedPart = 'host' | 'runner' | 'claude-code' | 'sign-in';

// What the app knows to be wrong, the first of: it can't reach the host, what runs Claude there
// has stopped, or Claude isn't signed in there.
export type DemoProblem = 'unreachable' | 'stopped' | 'signed-out';

// What the app is doing about it: connecting, which goes on to check the rest; starting or
// restarting what runs Claude there; waiting for you to sign in in your browser; or signing
// Claude in once you have.
export type DemoActivity = 'connecting' | 'starting' | 'restarting' | 'browser' | 'finishing';

// What there's to say once everything works: Claude was cut off in some sessions, or nothing was
// wrong when you had the app reconnect.
export type DemoNotice = 'cut-off' | 'nothing-wrong';

// A container or an SSH host of a demo, which does what a real one would as you put it right:
// it keeps what's really wrong there apart from what the app knows, so what doesn't touch the
// cause changes nothing. A restart, for one, undoes what kept Claude from signing in in a
// container, as Docker writes its hosts file again, but doesn't sign it in, and does nothing for
// an SSH host's own network. What would happen in your browser, or on the host, a timer or a
// button of the demo does (see fixOutside).
export class DemoHost {
  // The account Claude is signed in as there, and what the host runs.
  static readonly ACCOUNT = 'you@example.com';
  static readonly SERVER_VERSION = '1.6.7';
  static readonly CLAUDE_VERSION = '2.1.357';

  static readonly PARTS: CheckedPart[] = ['host', 'runner', 'claude-code', 'sign-in'];

  private static readonly CONNECT_MS = 1100;
  private static readonly CHECK_MS = 300;
  private static readonly RESTART_MS = 2000;
  private static readonly BROWSER_MS = 2200;
  private static readonly FINISH_MS = 900;
  // How long Claude takes to answer, for each session ahead of it.
  private static readonly ANSWER_MS = 2400;

  readonly kind: DemoKind;
  readonly words: HostWords;
  // Whether Claude ended there while the app couldn't reach it.
  private readonly endedMeanwhile: boolean;

  // What's really so there.
  private answers: boolean;
  private runs: boolean;
  private signedIn: boolean;
  private reachesSignIn: boolean;

  // What the app has of it: whether it's connected, or else why not, how many of the parts it
  // last found to work, from the first, and what it's doing.
  private seen: 'connected' | 'unreachable' | 'stopped';
  private passed: number;
  private underWay: DemoActivity | undefined;
  private signInFailedNow = false;
  private list: DemoSessionList;
  // Whether nothing was wrong when you had the app reconnect, whether what you asked for has
  // come to more than its status says, and whether you've closed what it said once it worked.
  private wasFine = false;
  private explained = false;
  private dismissed = false;

  // What ends what's under way, and Claude's answer in each session, by its ID.
  private timer: number | undefined;
  private readonly answersDue = new Map<number, number>();
  private readonly listeners = new Set<() => void>();
  private changes = 0;

  // One of kind that has failed with failure, or without it, one where everything works.
  constructor(kind: DemoKind, failure: DemoFailure | undefined) {
    this.kind = kind;
    this.words = DemoWords.of(kind);
    this.endedMeanwhile = failure === 'stopped' || kind === 'local';
    this.answers = failure !== 'unreachable';
    this.runs = failure !== 'stopped' && !(failure === 'unreachable' && kind === 'local');
    this.signedIn = failure !== 'sign-in' && failure !== 'sign-in-fails';
    this.reachesSignIn = failure !== 'sign-in-fails';
    this.seen = failure === 'stopped' || failure === 'unreachable' ? failure : 'connected';
    this.passed = DemoHost.workingParts(failure);
    this.list = DemoSessionList.start(kind, failure);
  }

  problem(): DemoProblem | undefined {
    if (this.seen !== 'connected') return this.seen;
    return this.signedIn ? undefined : 'signed-out';
  }

  activity() {
    return this.underWay;
  }

  // Whether the app can't tell what Claude is doing there now.
  isOffline() {
    return this.seen !== 'connected' || this.underWay === 'restarting';
  }

  // Where the check of part has got to, as a step's line shows it (see StepLine).
  stateOf(part: CheckedPart): SetupStepState {
    const index = DemoHost.PARTS.indexOf(part);
    if (index < this.passed) return 'done';
    if (index > this.passed) return 'pending';
    if (this.underWay) return 'running';
    return part === 'host' || this.signInFailedNow ? 'failed' : 'needs';
  }

  // The part that doesn't work, or that the app is seeing to.
  currentPart() {
    return DemoHost.PARTS[Math.min(this.passed, DemoHost.PARTS.length - 1)];
  }

  // Whether what you asked for there has come to more than its status says, such as why the app
  // can't connect, until everything works.
  explains() {
    return this.explained && (this.problem() !== undefined || this.underWay !== undefined);
  }

  // What there's to say now that everything works, until you've done it or closed it.
  notice(): DemoNotice | undefined {
    if (this.underWay || this.problem() || this.dismissed) return undefined;
    if (this.list.cutOff().length > 0) return 'cut-off';
    return this.wasFine ? 'nothing-wrong' : undefined;
  }

  // Whether restarting what runs Claude there can undo what keeps it from signing in.
  restartHelpsSignIn() {
    return this.words.signInFix === undefined;
  }

  // Whether the app can restart what runs Claude there now: over its connection, or on the local
  // machine, while Docker runs.
  canRestart() {
    return this.seen === 'connected' || (this.seen === 'stopped' && this.startsByItself());
  }

  sessions() {
    return this.list;
  }

  // What's left to do outside the app, in the words of the button that does it in the demo.
  outside(): string | undefined {
    if (this.underWay) return undefined;
    if (this.seen === 'unreachable') return this.words.unreachableFixed;
    if (this.seen === 'stopped' && !this.startsByItself()) return `the ${this.words.runner} is running again`;
    if (this.signInFailedNow && !this.reachesSignIn && !this.restartHelpsSignIn()) return this.words.signInFixed;
    return undefined;
  }

  // Closes the connection and opens it again, then checks one part after another, up to the
  // first that doesn't work. A stopped container on the local machine, the app starts itself.
  readonly reconnect = () => {
    if (this.underWay) return;
    this.asked(this.problem() === undefined);
    this.checkFrom(0);
  };

  // Restarts what runs Claude there, which ends Claude in each session, then checks the rest.
  readonly restart = () => {
    if (this.underWay) return;
    this.asked(false);
    this.explained = true;
    this.stopAnswers();
    this.list = this.list.interrupted();
    this.passed = DemoHost.PARTS.indexOf('runner');
    this.begin('restarting', DemoHost.RESTART_MS, () => {
      if (this.restartHelpsSignIn()) this.reachesSignIn = true;
      this.runs = true;
      this.seen = 'connected';
      this.checkFrom(DemoHost.PARTS.indexOf('claude-code'));
    });
  };

  // Opens Claude's page, again if it's open, and signs Claude in once you've signed in there.
  readonly signIn = () => {
    if (this.underWay && this.underWay !== 'browser') return;
    this.asked(false);
    this.explained = true;
    this.passed = DemoHost.PARTS.indexOf('sign-in');
    this.begin('browser', DemoHost.BROWSER_MS, () => this.begin('finishing', DemoHost.FINISH_MS, () => this.signInEnded()));
  };

  // Does what's left to do outside the app (see outside), after which the app goes on.
  readonly fixOutside = () => {
    if (this.seen === 'connected') {
      this.reachesSignIn = true;
      this.changed();
      return;
    }
    this.answers = true;
    this.runs = true;
    this.reconnect();
  };

  // Has Claude go on in every session it was cut off in.
  readonly continueAll = () => {
    this.goOn(this.list.continued());
  };

  // Closes what there was to say once everything worked (see notice).
  readonly dismiss = () => {
    this.dismissed = true;
    this.changed();
  };

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // How often it has changed, so that what draws it can tell that it has.
  version() {
    return this.changes;
  }

  stopTimers() {
    clearTimeout(this.timer);
    this.stopAnswers();
  }

  // How many parts work after failure, from the first.
  private static workingParts(failure: DemoFailure | undefined) {
    if (failure === 'unreachable') return DemoHost.PARTS.indexOf('host');
    if (failure === 'stopped') return DemoHost.PARTS.indexOf('runner');
    return failure ? DemoHost.PARTS.indexOf('sign-in') : DemoHost.PARTS.length;
  }

  // Whether the app can start what runs Claude there itself, once it has stopped, as it can on
  // the local machine.
  private startsByItself() {
    return this.words.startCommand === undefined;
  }

  // As you ask for something there, with nothing wrong yet (wasFine) or not.
  private asked(wasFine: boolean) {
    this.wasFine = wasFine;
    this.dismissed = false;
    this.signInFailedNow = false;
  }

  // Checks the parts from the one at index on, and says so once they all work.
  private checkFrom(index: number) {
    this.passed = index;
    const part = DemoHost.PARTS[index];
    if (part === undefined) {
      this.explained = false;
      return;
    }
    this.begin('connecting', index === 0 ? DemoHost.CONNECT_MS : DemoHost.CHECK_MS, () => this.checked(part));
  }

  // Goes on to the next part if this one works, and otherwise stops at it.
  private checked(part: CheckedPart) {
    if (part === 'host' && !this.answers) return this.stopAt('unreachable');
    if (part === 'runner' && !this.runs) {
      if (!this.startsByItself()) return this.stopAt('stopped');
      return this.begin('starting', DemoHost.RESTART_MS, () => {
        this.runs = true;
        this.checked(part);
      });
    }
    if (part === 'runner') this.reached();
    if (part === 'sign-in' && !this.signedIn) {
      this.explained = true;
      return;
    }
    this.checkFrom(this.passed + 1);
  }

  private stopAt(problem: 'unreachable' | 'stopped') {
    this.seen = problem;
    this.explained = true;
  }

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
    this.passed = DemoHost.PARTS.length;
    this.explained = false;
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
      .forEach(({ id }, index) => this.answerIn(id, DemoHost.ANSWER_MS * (index + 1)));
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
      this.list = this.list.answered(id);
      this.changed();
    }, ms);
    this.answersDue.set(id, due);
  }

  // Has activity under way for ms, and then done, which may begin another.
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

  private changed() {
    this.changes += 1;
    for (const listener of this.listeners) listener();
  }
}
