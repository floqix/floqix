import { useLayoutEffect, useState, type RefObject } from 'react';

// Whether a side panel has room beside what it's about, such as the chat's beside the
// chat (ChatSidePanel), or a skill's details beside the Skills page's list (SidePanel). In
// a window too narrow for both, neither would have the room it needs, so the panel opens
// in the other's place instead (see covering in ResizablePanel).
export class SidePanelRoom {
  // The least width that has room for both, in px: a side panel's narrowest, 340, and 440
  // for what's beside it, about what the centre panel has in the narrowest window (see
  // minWidth in app/ui/main.ts).
  private static readonly LEAST = 340 + 440;

  // Whether the element in row, which the two are in side by side, is too narrow for both:
  // measured before the window paints, and again as it changes width, but not while it's
  // hidden, with no width at all, such as the Skills page while a skill's page shows in
  // its place, so the panel comes back as it was.
  static useTooNarrow(row: RefObject<HTMLElement | null>) {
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
    }, []);
    return tooNarrow;
  }
}
