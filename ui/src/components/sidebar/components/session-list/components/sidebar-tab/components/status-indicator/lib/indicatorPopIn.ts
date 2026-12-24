import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';

// Which indicator a tab shows (see StatusIndicator): the question mark while Claude waits
// on you, the hourglass while its session waits its turn to run, the spinner while Claude
// works, then the alert while its latest answer is an error, read or not, the check while
// an answer you haven't opened waits, and otherwise the dot.
export type Indicator = 'asking' | 'waiting' | 'working' | 'quiet' | 'alert' | 'answer';

// Whether a tab's status indicator pops in (see StatusIndicator): a question mark that
// comes as Claude asks, an hourglass that comes as the session begins to wait, or a check
// or an alert that comes as a run ends, pops in once. One the row appears with doesn't, nor
// a check that comes as you mark the tab unread, from the dot, as the button that does
// showed it already (MarkUnreadButton).
//
// One IndicatorPopIn watches one tab's indicator, made by useIndicatorPopIn for the
// StatusIndicator that calls it.
export class IndicatorPopIn {
  // Whether the indicator pops in now, and what to tell when that changes.
  private popping = false;
  private readonly listeners = new Set<() => void>();
  // The indicator shown last time, so that only one that comes now pops in.
  private shown: Indicator;

  private constructor(indicator: Indicator) {
    this.shown = indicator;
  }

  // The pop-in of the indicator shown (indicator), for the StatusIndicator that calls it,
  // made once for it, which draws the indicator again each time it starts or stops
  // popping in. It looks before the window paints, so an indicator that comes pops in
  // from its first frame.
  static useIndicatorPopIn(indicator: Indicator) {
    const made = useRef<IndicatorPopIn | null>(null);
    made.current ??= new IndicatorPopIn(indicator);
    const popIn = made.current;
    useSyncExternalStore(popIn.subscribe, popIn.isPopping);

    useLayoutEffect(() => popIn.show(indicator), [indicator]);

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

  // The indicator is shown now (indicator), and pops in if it has just come.
  private show(indicator: Indicator) {
    this.change(IndicatorPopIn.cameNow(this.shown, indicator));
    this.shown = indicator;
  }

  // Whether indicator, in the place of the one shown before it (shown), has come as
  // Claude asks, as the session begins to wait or as a run ends, rather than as you marked
  // the tab unread, from the dot. Only the check comes that way, as a tab whose answer was
  // an error has the alert whether it's read or not.
  private static cameNow(shown: Indicator, indicator: Indicator) {
    if (indicator === shown) return false;
    return indicator === 'asking' || indicator === 'waiting' || indicator === 'alert' || (indicator === 'answer' && shown !== 'quiet');
  }
}
