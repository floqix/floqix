import { useEffect, useState, useSyncExternalStore } from 'react';
import { HealthWords, type HealthState } from './healthWords';

// How the demos' host that something is wrong on is doing. It starts with a sign-in that
// Anthropic rejects, and once you press what puts a problem right, it goes on by itself, as
// the real one would: what you pressed takes a moment, then the host is checked, and then
// it's healthy. Checking it again leaves what's wrong as it is, as nothing has changed there.
export class DemoHealthRun {
  // What comes after each thing that's under way, and how long it takes, in ms.
  private static readonly NEXT: Partial<Record<HealthState, { state: HealthState; after: number }>> = {
    connecting: { state: 'checking', after: 1500 },
    installing: { state: 'checking', after: 2000 },
    'signing-in': { state: 'checking', after: 2500 },
    checking: { state: 'healthy', after: 1500 },
  };
  private static readonly RECHECK_MS = 1200;

  private current: { state: HealthState; stopped: boolean; rechecking: boolean; checked: string } = {
    state: 'rejected',
    stopped: true,
    rechecking: false,
    checked: '2m ago',
  };
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly listeners = new Set<() => void>();

  // One for the demo that calls it, which draws again as it changes.
  static useDemoHealthRun() {
    const [run] = useState(() => new DemoHealthRun());
    useSyncExternalStore(run.subscribe, run.latest);
    useEffect(() => run.stop, [run]);
    return run;
  }

  state() {
    return this.current.state;
  }

  // Whether an error has stopped the sessions on the host. While it's being put right, they
  // stay as they were.
  hasStopped() {
    return this.current.stopped;
  }

  // Whether every host is being checked again.
  isRechecking() {
    return this.current.rechecking;
  }

  // Whether the hosts can be checked again: not while they are, or while something is put
  // right on one.
  canCheck() {
    const { state, rechecking } = this.current;
    return !rechecking && (state === 'healthy' || HealthWords.isProblem(state));
  }

  // How long ago the hosts were checked, in words.
  checked() {
    return this.current.checked;
  }

  // Has the host be in state, whatever it was doing.
  readonly pick = (state: HealthState) => {
    this.change({ state, stopped: this.stopsIn(state), rechecking: false, checked: 'just now' });
    const next = DemoHealthRun.NEXT[state];
    if (next) this.timer = setTimeout(() => this.pick(next.state), next.after);
  };

  // Puts right what's wrong, as its button does in the Status column. A host server that
  // doesn't answer has to be restarted there first (see restarted).
  readonly fix = () => {
    const { state } = this.current;
    if (state === 'rejected') this.pick('signing-in');
    if (state === 'not-installed') this.pick('installing');
    if (state === 'offline') this.pick('connecting');
    if (state === 'unconfirmed') this.pick('checking');
  };

  // The command has run on the host, which the demo can't see, so a button says so.
  readonly restarted = () => this.pick('connecting');

  readonly checkAgain = () => {
    if (!this.canCheck()) return;
    this.change({ ...this.current, rechecking: true });
    this.timer = setTimeout(() => this.change({ ...this.current, rechecking: false, checked: 'just now' }), DemoHealthRun.RECHECK_MS);
  };

  // Whether the sessions have stopped once the host is in state. A sign-in that can't be
  // checked hasn't failed.
  private stopsIn(state: HealthState) {
    if (state === 'healthy' || state === 'unconfirmed') return false;
    return HealthWords.isProblem(state) || this.current.stopped;
  }

  private change(next: typeof this.current) {
    clearTimeout(this.timer);
    this.current = next;
    for (const listener of this.listeners) listener();
  }

  private readonly stop = () => clearTimeout(this.timer);

  private readonly latest = () => this.current;

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
