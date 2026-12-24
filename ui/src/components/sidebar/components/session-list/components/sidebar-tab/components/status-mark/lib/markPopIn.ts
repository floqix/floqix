import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';

// Which mark a tab shows (see StatusMark): the question mark while its agent waits on you,
// the hourglass while its session waits its turn to run, the spinner while the agent works,
// then the alert while its latest answer is an error, seen or not, the check while an
// answer you haven't opened waits, and otherwise the dot.
export type Mark = 'asking' | 'waiting' | 'working' | 'quiet' | 'alert' | 'answer';

// Whether a tab's status mark pops in (see StatusMark): a question mark that comes as the
// agent asks, an hourglass that comes as the session begins to wait, or a check or an alert
// that comes as a run ends, pops in once. One the row appears with doesn't, nor a check
// that comes as you mark the tab unseen, from the dot, as the button that does showed it
// already (MarkUnseenButton).
//
// One MarkPopIn watches one tab's mark, made by useMarkPopIn for the StatusMark that calls
// it.
export class MarkPopIn {
  // Whether the mark pops in now, and what to tell when that changes.
  private popping = false;
  private readonly listeners = new Set<() => void>();
  // The mark shown last time, so that only one that comes now pops in.
  private shown: Mark;

  private constructor(mark: Mark) {
    this.shown = mark;
  }

  // The pop-in of the mark shown (mark), for the StatusMark that calls it, made once for
  // it, which draws the mark again each time it starts or stops popping in. It looks
  // before the window paints, so a mark that comes pops in from its first frame.
  static useMarkPopIn(mark: Mark) {
    const made = useRef<MarkPopIn | null>(null);
    made.current ??= new MarkPopIn(mark);
    const popIn = made.current;
    useSyncExternalStore(popIn.subscribe, popIn.isPopping);

    useLayoutEffect(() => popIn.show(mark), [mark]);

    return popIn;
  }

  // Whether the mark pops in now.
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

  // The mark is shown now (mark), and pops in if it has just come.
  private show(mark: Mark) {
    this.change(MarkPopIn.cameNow(this.shown, mark));
    this.shown = mark;
  }

  // Whether mark, in the place of the one shown before it (shown), has come as the agent
  // asks, as the session begins to wait or as a run ends, rather than as you marked the tab
  // unseen, from the dot. Only the check comes that way, as a tab whose answer was an error
  // has the alert whether it's seen or not.
  private static cameNow(shown: Mark, mark: Mark) {
    return mark !== shown && (mark === 'asking' || mark === 'waiting' || mark === 'alert' || (mark === 'answer' && shown !== 'quiet'));
  }
}
