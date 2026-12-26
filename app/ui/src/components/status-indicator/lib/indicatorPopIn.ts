import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { SessionState } from '@/lib/sessionStates';

// Whether a session's status indicator pops in (see StatusIndicator): a question mark that
// comes as Claude asks, an hourglass that comes as the session begins to wait, or a check
// or an alert that comes as a run ends, pops in once. One the row appears with doesn't, nor
// a check that comes as you mark the session unread, from the dot, as the button that does
// showed it already (MarkUnreadButton).
//
// One IndicatorPopIn watches one session's indicator, made by useIndicatorPopIn for the
// StatusIndicator that calls it.
export class IndicatorPopIn {
  // Whether the indicator pops in now, and what to tell when that changes.
  private popping = false;
  private readonly listeners = new Set<() => void>();
  // The state whose indicator was shown last time, so that only one that comes now pops in.
  private shown: SessionState;

  private constructor(state: SessionState) {
    this.shown = state;
  }

  // The pop-in of the indicator of the session's state (state), for the StatusIndicator that
  // calls it, made once for it, which draws the indicator again each time it starts or stops
  // popping in. It looks before the window paints, so an indicator that comes pops in
  // from its first frame.
  static useIndicatorPopIn(state: SessionState) {
    const made = useRef<IndicatorPopIn | null>(null);
    made.current ??= new IndicatorPopIn(state);
    const popIn = made.current;
    useSyncExternalStore(popIn.subscribe, popIn.isPopping);

    useLayoutEffect(() => popIn.show(state), [state]);

    return popIn;
  }

  // Whether the indicator pops in now.
  readonly isPopping = () => this.popping;

  // The pop-in has played out.
  ended() {
    this.change(false);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private change(popping: boolean) {
    if (popping === this.popping) return;
    this.popping = popping;
    for (const listener of this.listeners) listener();
  }

  // The session's state is this one now (state), whose indicator pops in if it has just
  // come.
  private show(state: SessionState) {
    this.change(IndicatorPopIn.cameNow(this.shown, state));
    this.shown = state;
  }

  // Whether the indicator of state, in the place of the one shown before it (shown), has
  // come as Claude asks, as the session begins to wait or as a run ends, rather than as you
  // marked the session unread, from the dot. Only the check comes that way, as a session
  // whose answer was an error has the alert whether it's read or not.
  private static cameNow(shown: SessionState, state: SessionState) {
    if (state === shown) return false;
    return state === 'asking' || state === 'waiting' || state === 'failed' || (state === 'unread' && shown !== 'read');
  }
}
