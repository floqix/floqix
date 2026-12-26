import { useLayoutEffect, useRef, type RefObject } from 'react';

// Keeps a scrolling element at its end as what it shows grows, while you're at its end,
// as a command's output keeps to its end on the command's card (see OutputTail):
// scrolling up more than 4px stops that, and scrolling back down starts it again.
//
// One KeepAtEnd keeps one element so, made by useKeepAtEnd for the component that calls
// it.
export class KeepAtEnd {
  // How far from its end you can scroll the element and still be at its end, in px.
  private static readonly AT_END_PX = 4;

  private readonly getElement: () => HTMLElement | null;
  // Whether you're at the element's end, as of your last scroll. It starts there.
  private atEnd = true;

  constructor(getElement: () => HTMLElement | null) {
    this.getElement = getElement;
  }

  // Keeps the element (ref) at its end, while you're at its end, each time what it shows
  // (content) changes, before the window paints. Made once for the component that calls
  // it, whose scroll handler on the element calls scrolled.
  static useKeepAtEnd(ref: RefObject<HTMLElement | null>, content: unknown): KeepAtEnd {
    const keeper = useRef<KeepAtEnd | null>(null);
    keeper.current ??= new KeepAtEnd(() => ref.current);
    const now = keeper.current;
    useLayoutEffect(() => {
      now.toEnd();
    }, [content]);
    return now;
  }

  // You scrolled the element (its onScroll): whether that left its end, or came back to
  // it.
  scrolled() {
    const element = this.getElement();
    if (element) this.atEnd = element.scrollHeight - element.scrollTop - element.clientHeight <= KeepAtEnd.AT_END_PX;
  }

  // Scrolls the element to its end, while you're there.
  private toEnd() {
    const element = this.getElement();
    if (element && this.atEnd) element.scrollTop = element.scrollHeight;
  }
}
