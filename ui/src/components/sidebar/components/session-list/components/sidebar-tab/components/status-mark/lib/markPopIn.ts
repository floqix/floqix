import { useLayoutEffect, useRef, useState } from 'react';

// Which mark a tab shows (see StatusMark): the question mark while its agent waits on you,
// the spinner while it works, then, while there's an answer you haven't opened, the alert
// if it was an error or the check if it wasn't, and otherwise the dot.
export type Mark = 'asking' | 'working' | 'quiet' | 'alert' | 'answer';

// Whether a tab's status mark pops in (see StatusMark): a question mark that comes as the
// agent asks, or a check or an alert that comes as a run ends, pops in once. One the row
// appears with doesn't, nor a check or an alert that comes as you mark the tab unseen,
// from the dot, as the button that does showed it already (MarkUnseenButton).
//
// One MarkPopIn watches one tab's mark, made by useMarkPopIn for the StatusMark that calls
// it.
export class MarkPopIn {
  // Draws the mark again, popping in or not.
  private readonly setPopping: (popping: boolean) => void;
  // The mark shown last time, so that only one that comes now pops in.
  private shown: Mark;

  private constructor(mark: Mark, setPopping: (popping: boolean) => void) {
    this.shown = mark;
    this.setPopping = setPopping;
  }

  // Whether the mark shown (mark) pops in now, and the MarkPopIn that says so, for the
  // StatusMark that calls it, made once for it. It looks before the window paints, so a
  // mark that comes pops in from its first frame.
  static useMarkPopIn(mark: Mark): [boolean, MarkPopIn] {
    const [popping, setPopping] = useState(false);
    const popIn = useRef<MarkPopIn | null>(null);
    popIn.current ??= new MarkPopIn(mark, setPopping);
    const markPopIn = popIn.current;

    useLayoutEffect(() => markPopIn.show(mark), [mark]);

    return [popping, markPopIn];
  }

  // The pop-in has played out.
  ended() {
    this.setPopping(false);
  }

  // The mark is shown now (mark), and pops in if it has just come.
  private show(mark: Mark) {
    this.setPopping(MarkPopIn.cameNow(this.shown, mark));
    this.shown = mark;
  }

  // Whether mark, in the place of the one shown before it (shown), has come as the agent
  // asks or as a run ends, rather than as you marked the tab unseen, from the dot.
  private static cameNow(shown: Mark, mark: Mark) {
    return mark !== shown && (mark === 'asking' || ((mark === 'alert' || mark === 'answer') && shown !== 'quiet'));
  }
}
