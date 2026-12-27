import { useLayoutEffect, useRef, type createRef } from 'react';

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
// They're marked again on every scroll (sync); a ResizeObserver catches the list or its
// content changing size, a frame later, once layout has settled.
//
// One EdgeFade fades one list, made by useEdgeFade for the component that calls it.
export class EdgeFade {
  private static readonly INSTANT_LIMIT_MS = 1000;

  private readonly listRef: ReturnType<typeof createRef<HTMLElement>>;
  private settling = false;
  private settleFrame?: number;
  private instantLimit?: number;
  // The frame a change of size is marked in, while one is on its way.
  private resizeFrame?: number;

  private constructor(listRef: ReturnType<typeof createRef<HTMLElement>>) {
    this.listRef = listRef;
  }

  // The fades of a list, for the component that calls it, made once for it: listRef is
  // the scrolling element, and contentRef the element inside it that holds the messages.
  static useEdgeFade(listRef: ReturnType<typeof createRef<HTMLElement>>, contentRef: ReturnType<typeof createRef<HTMLElement>>) {
    const fade = useRef<EdgeFade>(null);
    fade.current ??= new EdgeFade(listRef);

    // While the list is shown. In a hidden tab React stops its effects, so coming back
    // counts as appearing again.
    useLayoutEffect(() => fade.current?.watch(contentRef), [listRef, contentRef]);

    return fade.current;
  }

  // Marks the edges that have content past them.
  sync() {
    const list = this.listRef.current;
    // Not shown, as in a hidden tab: keep the fades it had until it's back.
    if (!list || list.clientHeight === 0) return;
    const overflow = list.scrollHeight - list.clientHeight;
    const top = list.scrollTop;
    list.toggleAttribute('data-fade-start', overflow > 1 && top > 1);
    list.toggleAttribute('data-fade-end', overflow > 1 && top < overflow - 1);
    if (overflow > 1) this.settle(list);
  }

  // Marks the list's edges whenever it or its content changes size, until the returned
  // function is called. Where the list is as it appears isn't a change, so the fades
  // apply at once until it settles.
  private watch(contentRef: ReturnType<typeof createRef<HTMLElement>>) {
    const list = this.listRef.current;
    const content = contentRef.current;
    if (!list || !content) return;
    this.startInstant(list);
    const observer = new ResizeObserver(this.syncNextFrame);
    observer.observe(list);
    observer.observe(content);
    this.sync();
    return () => {
      observer.disconnect();
      this.cancelNextFrame();
      this.endInstant(list);
    };
  }

  // Marks the edges a frame from now, once layout has settled, however many sizes change
  // before then.
  private readonly syncNextFrame = () => {
    if (this.resizeFrame !== undefined) return;
    this.resizeFrame = requestAnimationFrame(() => {
      this.resizeFrame = undefined;
      this.sync();
    });
  };

  private cancelNextFrame() {
    if (this.resizeFrame !== undefined) cancelAnimationFrame(this.resizeFrame);
    this.resizeFrame = undefined;
  }

  // The fades apply at once (data-fade-instant) until the list settles, or for a second
  // at most.
  private startInstant(list: HTMLElement) {
    list.setAttribute('data-fade-instant', '');
    this.settling = false;
    this.instantLimit = setTimeout(() => {
      if (this.settleFrame === undefined) this.endInstant(list);
    }, EdgeFade.INSTANT_LIMIT_MS);
  }

  // The list's content overflows: once it has held for two frames, the fades ease again.
  private settle(list: HTMLElement) {
    if (this.settling || !list.hasAttribute('data-fade-instant')) return;
    this.settling = true;
    this.settleFrame = requestAnimationFrame(() => {
      this.settleFrame = requestAnimationFrame(() => this.endInstant(list));
    });
  }

  private endInstant(list: HTMLElement) {
    if (this.settleFrame !== undefined) cancelAnimationFrame(this.settleFrame);
    this.settleFrame = undefined;
    clearTimeout(this.instantLimit);
    list.removeAttribute('data-fade-instant');
  }
}
