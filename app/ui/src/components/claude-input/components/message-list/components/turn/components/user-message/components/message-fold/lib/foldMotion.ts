// Adapted from the reference design's fold for a long message you sent; see
// THIRD_PARTY_NOTICES.md. Modified from the original: its opening and closing in a class
// of their own.

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

// Where a fold is: whether it's open, and while it opens or closes (moving), the height
// it's heading for, if it's known.
type FoldState = { open: boolean; moving: boolean; heading: number | undefined };

// Whether a long message's fold is open (see MessageFold), and how its height moves as it
// opens and closes: from where it is to where it's going, over the 220ms MessageFold.css
// gives the move. While it moves, the fold is drawn at the height it's heading for. One
// FoldMotion moves one fold, made for it by useFoldMotion.
export class FoldMotion {
  // Ends a move that never reports its end. A little over the 220ms the height takes
  // (MessageFold.css).
  private static readonly FALLBACK_MS = 300;

  // Where the fold is, and what to tell when that changes.
  private now: FoldState = { open: false, moving: false, heading: undefined };
  private readonly listeners = new Set<() => void>();
  private fallbackTimer: number | undefined;

  // The motion of the fold that calls it, made once for it, which draws the fold again
  // each time where it is changes.
  static useFoldMotion() {
    const made = useRef<FoldMotion | null>(null);
    made.current ??= new FoldMotion();
    const motion = made.current;
    useSyncExternalStore(motion.subscribe, motion.state);
    useEffect(() => () => motion.stopTimer(), [motion]);
    return motion;
  }

  // Whether the fold is open.
  isOpen() {
    return this.now.open;
  }

  // Whether the fold is opening or closing.
  isMoving() {
    return this.now.moving;
  }

  // The height the fold is heading for while it opens or closes, in px.
  heading() {
    return this.now.heading;
  }

  // Opens the fold (open) or closes it at once, as under reduced motion.
  switchAtOnce(open: boolean) {
    clearTimeout(this.fallbackTimer);
    this.change({ open, moving: false, heading: undefined });
  }

  // Opens the fold, its height moving from the fold to the whole text (content).
  unfold(content: HTMLElement | null) {
    this.finishLater();
    this.change({ open: true, moving: true, heading: content?.offsetHeight });
  }

  // Closes the fold, its height moving from where it is (clip) to the fold (foldHeight).
  // Open, the clip has no set height, and a height can't move from none: this sets it to
  // the height it has now, lets the browser lay that out, then heads for the fold.
  fold(clip: HTMLElement | null, foldHeight: number | undefined) {
    this.finishLater();
    flushSync(() => this.change({ open: false, moving: true, heading: clip?.offsetHeight }));
    clip?.getBoundingClientRect();
    this.change({ open: false, moving: true, heading: foldHeight });
  }

  // The move is over: the height has got where it was going, or its time ran out.
  readonly finish = () => {
    clearTimeout(this.fallbackTimer);
    this.change({ ...this.now, moving: false, heading: undefined });
  };

  private finishLater() {
    clearTimeout(this.fallbackTimer);
    this.fallbackTimer = setTimeout(this.finish, FoldMotion.FALLBACK_MS);
  }

  private stopTimer() {
    clearTimeout(this.fallbackTimer);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly state = () => this.now;

  // Moves the fold to where it is now (next), and tells the fold to draw again, unless
  // nothing it draws has changed.
  private change(next: FoldState) {
    const { open, moving, heading } = this.now;
    if (next.open === open && next.moving === moving && next.heading === heading) return;
    this.now = next;
    for (const listener of this.listeners) listener();
  }
}
