import { useLayoutEffect, useRef, useState, type createRef } from 'react';

// The text of a row in the box under a step (see ToolCallBox), which the row truncates to
// its first lines until it's opened: whether it's truncated, measured as it's laid out
// and again as its size changes, and whether a click on it ends selecting some of it,
// which leaves the row as it is.
export class ClippedText {
  // A ref for the row's text, and whether the text is taller than the row shows of it
  // (clipped), measured while the row is closed (open false), and again as text changes.
  static useClipped(text: string, open: boolean) {
    const ref = useRef<HTMLDivElement>(null);
    const [clipped, setClipped] = useState(false);

    useLayoutEffect(() => {
      const element = ref.current;
      if (!element || open) return undefined;
      const measure = () => setClipped(element.scrollHeight > element.clientHeight + 1);
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => observer.disconnect();
    }, [text, open]);

    return { ref, clipped };
  }

  // Whether some of the page's text is selected inside the element (ref), as it is when a
  // click ends selecting it.
  static hasSelectionIn(ref: ReturnType<typeof createRef<HTMLElement>>): boolean {
    const selection = window.getSelection();
    return Boolean(selection && !selection.isCollapsed && ref.current?.contains(selection.anchorNode));
  }
}
