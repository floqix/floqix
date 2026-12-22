import { useRef, useSyncExternalStore } from 'react';
import type { DemoSnapshot } from './interfaces/DemoSnapshot';
import { SampleSession } from './sampleSession';

// Where a demo is in the sample session (see SampleSession), made once for each demo by
// usePlayback, so each plays on its own, and which draws the demo again at each move.
// Only a move on lights up what arrived or changed at the step: one back, or to the
// start, doesn't.
export class Playback {
  // The step shown, whether it was reached by moving on, and what the demo shows there.
  private step = SampleSession.START;
  private forward = false;
  private shown: DemoSnapshot = SampleSession.at(SampleSession.START);
  private readonly listeners = new Set<() => void>();

  // The playback of the demo that calls it, made once for it, which draws the demo again
  // at each move.
  static usePlayback() {
    const made = useRef<Playback | null>(null);
    made.current ??= new Playback();
    const playback = made.current;
    useSyncExternalStore(playback.subscribe, playback.snapshot);
    return playback;
  }

  // What the demo shows at its step, which changes only when it moves.
  readonly snapshot = () => this.shown;

  // The step shown, counted from 0, and how many steps there are.
  stepShown() {
    return this.step;
  }

  stepCount() {
    return SampleSession.STEPS.length;
  }

  isAtStart() {
    return this.step === 0;
  }

  isAtEnd() {
    return this.step === SampleSession.STEPS.length - 1;
  }

  // Whether what's named id, a commit's hash or the pull request's #number, arrived or
  // changed at the step the demo has just moved on to, so it lights up.
  isFresh(id: string) {
    return this.forward && this.shown.fresh.includes(id);
  }

  next() {
    if (!this.isAtEnd()) this.moveTo(this.step + 1, true);
  }

  back() {
    if (!this.isAtStart()) this.moveTo(this.step - 1, false);
  }

  startOver() {
    this.moveTo(0, false);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private moveTo(step: number, forward: boolean) {
    this.step = step;
    this.forward = forward;
    this.shown = SampleSession.at(step);
    for (const listener of this.listeners) listener();
  }
}
