import { useLayoutEffect, useRef, type RefObject } from 'react';

// The conversation's edge fades: instead of cutting its messages off, the list fades
// them out at an edge while there's more past it, 24px at the top once you've scrolled
// down and 12px at the bottom while there's more below. The fades are a mask
// (MessageList.css); this marks which edges have content past them (data-fade-start
// and data-fade-end on the list), so scrolling never redraws React.
//
// They ease in and out over 150ms as you scroll. Where the list already is when it
// appears (a chat opened, or its tab shown again) isn't a change: until its content
// has overflowed and held for two frames, or for a second at most, the fades apply at
// once (data-fade-instant).
//
// MessageList calls sync from the list's scroll handler; a ResizeObserver catches the
// list or its content changing size, a frame later, once layout has settled.
//
// One EdgeFade fades one list, made by useEdgeFade for the component that calls it.
export class EdgeFade {
  private static readonly INSTANT_LIMIT_MS = 1000;

  private readonly getList: () => HTMLElement | null;
  private settling = false;
  private settleFrame: number | null = null;
  private instantLimit: number | undefined;

  constructor(getList: () => HTMLElement | null) {
    this.getList = getList;
  }

  // The fades of a list, for the component that calls it, made once for it: listRef is
  // the scrolling element, and contentRef the element inside it that holds the messages.
  static useEdgeFade(listRef: RefObject<HTMLElement | null>, contentRef: RefObject<HTMLElement | null>) {
    const fade = useRef<EdgeFade | null>(null);
    fade.current ??= new EdgeFade(() => listRef.current);

    // While the list is shown. In a hidden tab React stops its effects, so coming back
    // counts as appearing again.
    useLayoutEffect(() => fade.current?.watch(listRef.current, contentRef.current), [listRef, contentRef]);

    return fade.current;
  }

  // Marks the edges that have content past them.
  sync() {
    const list = this.getList();
    // Not shown, as in a hidden tab: keep the fades it had until it's back.
    if (!list || list.clientHeight === 0) return;
    const overflow = list.scrollHeight - list.clientHeight;
    const top = list.scrollTop;
    list.toggleAttribute('data-fade-start', overflow > 1 && top > 1);
    list.toggleAttribute('data-fade-end', overflow > 1 && top < overflow - 1);
    if (overflow <= 1 || this.settling || !list.hasAttribute('data-fade-instant')) return;
    this.settling = true;
    this.settleFrame = requestAnimationFrame(() => {
      this.settleFrame = requestAnimationFrame(() => this.endInstant(list));
    });
  }

  // Marks the list's edges whenever it or its content changes size, until the returned
  // function is called.
  watch(list: HTMLElement | null, content: HTMLElement | null) {
    if (!list || !content) return;
    list.setAttribute('data-fade-instant', '');
    this.settling = false;
    this.instantLimit = setTimeout(() => {
      if (this.settleFrame === null) this.endInstant(list);
    }, EdgeFade.INSTANT_LIMIT_MS);
    let frame: number | null = null;
    const schedule = () => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        this.sync();
      });
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(list);
    observer.observe(content);
    this.sync();
    return () => {
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      this.endInstant(list);
    };
  }

  private endInstant(list: HTMLElement) {
    if (this.settleFrame !== null) cancelAnimationFrame(this.settleFrame);
    this.settleFrame = null;
    clearTimeout(this.instantLimit);
    list.removeAttribute('data-fade-instant');
  }
}
