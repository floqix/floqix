import { useEffect, useRef, type RefObject } from 'react';

// How the row of files attached to the message scrolls (see AttachedFiles): sideways,
// moving to its end when a file is added, so the new one shows.
export class FileRowScroll {
  // A ref for the row's scrolling element, which moves to its end whenever count, how
  // many files it has, grows.
  static useNewestInView(count: number): RefObject<HTMLDivElement | null> {
    const scrollerRef = useRef<HTMLDivElement>(null);
    // How many files the row had as of the last change.
    const shown = useRef(count);
    useEffect(() => {
      const added = count > shown.current;
      shown.current = count;
      const scroller = scrollerRef.current;
      if (added && scroller) scroller.scrollLeft = scroller.scrollWidth;
    }, [count]);
    return scrollerRef;
  }
}
