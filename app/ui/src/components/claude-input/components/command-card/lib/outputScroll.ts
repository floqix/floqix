import { useLayoutEffect, useRef, type createRef } from 'react';

// Where a command's output is scrolled to on the command's card (see OutputTail), which stays at
// the output's end as it grows, while you're there: scrolling up more than 4px stops that, and
// scrolling back down starts it again.
//
// One OutputScroll is made by useOutputScroll for the component that calls it.
export class OutputScroll {
  // How far from its end you can scroll the element and still be at its end, in px.
  private static readonly AT_END_PX = 4;

  private readonly ref: ReturnType<typeof createRef<HTMLElement>>;
  // Whether you're at the element's end, as of your last scroll. It starts there.
  private atEnd = true;

  constructor(ref: ReturnType<typeof createRef<HTMLElement>>) {
    this.ref = ref;
  }

  // Keeps the element (ref) at its end, while you're at its end, each time what it shows
  // (content) changes, before the window paints. Made once for the component that calls
  // it, whose scroll handler on the element calls scrolled.
  static useOutputScroll(ref: ReturnType<typeof createRef<HTMLElement>>, content: unknown): OutputScroll {
    const made = useRef<OutputScroll>(null);
    made.current ??= new OutputScroll(ref);
    const scroll = made.current;
    useLayoutEffect(() => {
      scroll.toEnd();
    }, [content]);
    return scroll;
  }

  // You scrolled the element (its onScroll): whether that left its end, or came back to
  // it.
  scrolled() {
    const element = this.ref.current;
    if (element) this.atEnd = element.scrollHeight - element.scrollTop - element.clientHeight <= OutputScroll.AT_END_PX;
  }

  // Scrolls the element to its end, while you're there.
  private toEnd() {
    const element = this.ref.current;
    if (element && this.atEnd) element.scrollTop = element.scrollHeight;
  }
}
