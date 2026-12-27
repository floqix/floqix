// Adapted from the reference design's fold for a long message you sent; see
// THIRD_PARTY_NOTICES.md. Modified from the original: how tall the fold is, measured in
// a class of its own.

import { useLayoutEffect, useState, type createRef } from 'react';

// How tall a long message you sent folds to (see MessageFold): its first ten lines, when
// that hides at least two more.
export class FoldHeight {
  // A long message folds to this many of its lines...
  private static readonly LINES = 10;
  // ...when that hides at least this many more, so opening it never shows just one line.
  private static readonly MIN_HIDDEN_LINES = 2;

  // The folded height in px, or undefined while the whole message fits. It's measured
  // from the text (contentRef) as drawn, at the line height of what clips it (clipRef),
  // so a long line that wraps counts by the room it takes; again whenever the text
  // changes size, as when the window narrows; and before it's drawn, so a long message
  // never flashes at full length.
  static useFoldHeight(clipRef: ReturnType<typeof createRef<HTMLElement>>, contentRef: ReturnType<typeof createRef<HTMLElement>>) {
    const [height, setHeight] = useState<number>();
    useLayoutEffect(() => {
      const clip = clipRef.current;
      const content = contentRef.current;
      if (!clip || !content) return;
      const measure = () => {
        // Not drawn, as in a hidden tab: keep the fold it had rather than guess.
        if (content.offsetHeight > 0) setHeight(FoldHeight.of(clip, content));
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(content);
      return () => observer.disconnect();
    }, [clipRef, contentRef]);
    return height;
  }

  // The folded height of the text (content) at its clip's line height, or undefined when
  // the whole of it fits.
  private static of(clip: HTMLElement, content: HTMLElement) {
    const lineHeight = Number.parseFloat(getComputedStyle(clip).lineHeight) || 22;
    const fold = Math.round(lineHeight * FoldHeight.LINES);
    return content.offsetHeight > fold + lineHeight * FoldHeight.MIN_HIDDEN_LINES ? fold : undefined;
  }
}
