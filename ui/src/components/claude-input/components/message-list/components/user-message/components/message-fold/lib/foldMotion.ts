// Adapted from the reference design's fold for a long message you sent; see
// THIRD_PARTY_NOTICES.md. Modified from the original: its opening and closing in a class
// of their own.

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

// The height a fold is heading for while it opens or closes.
type Heading = { height: number | undefined };

// Whether a long message's fold is open (see MessageFold), and how its height moves as it
// opens and closes: from where it is to where it's going, over the 220ms MessageFold.css
// gives the move. While it moves, the fold is drawn at the height it's heading for.
export class FoldMotion {
  // Ends a move that never reports its end. A little over the 220ms the height takes
  // (MessageFold.css).
  private static readonly FALLBACK_MS = 300;

  private readonly setOpen: (open: boolean) => void;
  private readonly setHeading: (heading: Heading | undefined) => void;
  private fallbackTimer: number | undefined;

  private constructor(setOpen: (open: boolean) => void, setHeading: (heading: Heading | undefined) => void) {
    this.setOpen = setOpen;
    this.setHeading = setHeading;
  }

  // For the component that calls it: whether its fold is open, the height the fold is
  // heading for while it opens or closes (undefined once it's still), and the motion that
  // opens and closes it, made once for it.
  static useFoldMotion() {
    const [open, setOpen] = useState(false);
    const [heading, setHeading] = useState<Heading>();
    const motion = useRef<FoldMotion | null>(null);
    motion.current ??= new FoldMotion(setOpen, setHeading);
    useEffect(() => () => motion.current?.stopTimer(), []);
    return { open, heading, motion: motion.current };
  }

  // Opens the fold (open) or closes it at once, as under reduced motion.
  switchAtOnce(open: boolean) {
    this.finish();
    this.setOpen(open);
  }

  // Opens the fold, its height moving from the fold to the whole text (content).
  unfold(content: HTMLElement | null) {
    this.finishLater();
    this.setHeading({ height: content?.offsetHeight });
    this.setOpen(true);
  }

  // Closes the fold, its height moving from where it is (clip) to the fold (foldHeight).
  // Open, the clip has no set height, and a height can't move from none: this sets it to
  // the height it has now, lets the browser lay that out, then heads for the fold.
  fold(clip: HTMLElement | null, foldHeight: number | undefined) {
    this.finishLater();
    flushSync(() => {
      this.setHeading({ height: clip?.offsetHeight });
      this.setOpen(false);
    });
    clip?.getBoundingClientRect();
    this.setHeading({ height: foldHeight });
  }

  // The move is over: the height has got where it was going, or its time ran out.
  readonly finish = () => {
    clearTimeout(this.fallbackTimer);
    this.setHeading(undefined);
  };

  private finishLater() {
    clearTimeout(this.fallbackTimer);
    this.fallbackTimer = setTimeout(this.finish, FoldMotion.FALLBACK_MS);
  }

  private stopTimer() {
    clearTimeout(this.fallbackTimer);
  }
}
