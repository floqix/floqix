import { useLayoutEffect, useState, type createRef } from 'react';

// Whether a side panel has room beside what it's about, such as the chat's beside the
// chat (ChatSidePanel), or an event's details beside the Performance page's list (SidePanel). In
// a window too narrow for both, neither would have the room it needs, so the panel opens
// in the other's place instead (see covering in ResizablePanel).
export class SidePanelRoom {
  // The least width that has room for both, in px: a side panel's narrowest, 340, and 440
  // for what's beside it, about what the centre panel has in the narrowest window (see
  // minWidth in app/ui/main.ts).
  private static readonly LEAST = 340 + 440;

  // Whether the element in row, which the two are in side by side, is too narrow for both:
  // measured before the window paints, and again as it changes width. While it's out of sight,
  // as a session is once you've gone to another, it has no width to go by, so it stays as it
  // was, and a panel beside it is there as you come back rather than sliding in again. A caller
  // that keeps the row in an <Activity> says whether that's shown (shown), as one that starts
  // hidden, such as the chat of a session you haven't opened yet, has no row until it is.
  static useTooNarrow(row: ReturnType<typeof createRef<HTMLElement>>, shown = true) {
    const [tooNarrow, setTooNarrow] = useState(false);
    useLayoutEffect(() => {
      const element = row.current;
      if (!element) return;
      const measure = () => {
        if (element.clientWidth > 0) setTooNarrow(element.clientWidth < SidePanelRoom.LEAST);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => observer.disconnect();
    }, [shown]);
    return tooNarrow;
  }
}
