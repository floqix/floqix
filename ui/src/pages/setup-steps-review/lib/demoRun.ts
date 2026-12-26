import type { SetupCommand } from './interfaces/SetupCommand';
import type { SetupPhase } from './interfaces/SetupPhase';
import { type DemoKind, SetupScript } from './setupScript';

// Where a step of a demo's setup is: not started, running, done or failed.
export type StepState = 'waiting' | 'running' | 'done' | 'failed';

// Where one demo of the setup steps review has got to, as a value that's never changed: each
// change makes another (see DemoFrame, which keeps it). Its steps run one after another, by
// their place in all of the phases' steps together (at): those before it are done, it runs,
// unless it has failed, and those after it wait. Once all have run, Claude is still to sign in.
export class DemoRun {
  readonly kind: DemoKind;
  readonly phases: SetupPhase[];
  readonly at: number;
  readonly failed: boolean;
  readonly signedIn: boolean;
  // Whether the steps go on by themselves (see DemoFrame's timer).
  readonly playing: boolean;
  // How long the running step has been running, in the demo's seconds.
  readonly elapsed: number;

  constructor(kind: DemoKind, at = 0, failed = false, signedIn = false, playing = true, elapsed = 0) {
    this.kind = kind;
    this.phases = SetupScript.phasesOf(kind);
    this.at = at;
    this.failed = failed;
    this.signedIn = signedIn;
    this.playing = playing;
    this.elapsed = elapsed;
  }

  get name() {
    return SetupScript.nameOf(this.kind);
  }

  // How many steps all the phases have.
  get total() {
    return this.phases.reduce((sum, phase) => sum + phase.commands.length, 0);
  }

  // Whether every step has run, so all that's left is signing in.
  get ran() {
    return this.at >= this.total;
  }

  // The place among all steps of the first step of the phase at index.
  firstOf(index: number) {
    return this.phases.slice(0, index).reduce((sum, phase) => sum + phase.commands.length, 0);
  }

  stateOf(phase: number, command: number): StepState {
    const place = this.firstOf(phase) + command;
    if (place < this.at) return 'done';
    if (place > this.at) return 'waiting';
    return this.failed ? 'failed' : 'running';
  }

  phaseStateOf(index: number): StepState {
    const first = this.firstOf(index);
    const last = first + this.phases[index].commands.length;
    if (this.at >= last) return this.phases[index].signIn && !this.signedIn ? 'running' : 'done';
    if (this.at < first) return 'waiting';
    return this.failed ? 'failed' : 'running';
  }

  // How many of the phase at index's steps are done.
  doneIn(index: number) {
    return Math.max(0, Math.min(this.phases[index].commands.length, this.at - this.firstOf(index)));
  }

  // The step that runs now, or failed, with its phase, unless all have run.
  current(): { phase: SetupPhase; command: SetupCommand } | undefined {
    let place = this.at;
    for (const phase of this.phases) {
      if (place < phase.commands.length) return { phase, command: phase.commands[place] };
      place -= phase.commands.length;
    }
    return undefined;
  }

  // One second later: the running step goes on, or is done once it has taken its time.
  tick() {
    const now = this.current();
    if (!now || this.failed || !this.playing) return this;
    if (this.elapsed + 1 < now.command.seconds) return this.with({ elapsed: this.elapsed + 1 });
    return this.with({ at: this.at + 1, elapsed: 0 });
  }

  next() {
    return this.ran || this.failed ? this : this.with({ at: this.at + 1, elapsed: 0 });
  }

  fail() {
    return this.ran ? this : this.with({ failed: true, playing: false });
  }

  retry() {
    return this.with({ failed: false, playing: true, elapsed: 0 });
  }

  togglePlaying() {
    return this.with({ playing: !this.playing });
  }

  signIn() {
    return this.with({ signedIn: true });
  }

  static start(kind: DemoKind) {
    return new DemoRun(kind);
  }

  private with(change: Partial<Pick<DemoRun, 'at' | 'failed' | 'signedIn' | 'playing' | 'elapsed'>>) {
    return new DemoRun(
      this.kind,
      change.at ?? this.at,
      change.failed ?? this.failed,
      change.signedIn ?? this.signedIn,
      change.playing ?? this.playing,
      change.elapsed ?? this.elapsed,
    );
  }
}
