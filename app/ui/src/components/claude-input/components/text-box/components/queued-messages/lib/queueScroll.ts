import { useEffect, useRef, type RefObject } from 'react';

// How the queue's open list scrolls (see QueuedMessages): it shows up to five rows, then
// scrolls, keeping the newest in view as they come.
export class QueueScroll {
  // How many rows the open list shows before it scrolls (see QueuedMessages.css).
  private static readonly VISIBLE_ROWS = 5;

  // A ref for the list of a queue of count messages, which keeps the newest in view
  // while the list is open.
  static useNewestInView(count: number, open: boolean): RefObject<HTMLDivElement | null> {
    const listRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
      const list = listRef.current;
      if (open && count >= QueueScroll.VISIBLE_ROWS && list) list.scrollTop = list.scrollHeight;
    }, [count, open]);
    return listRef;
  }
}
