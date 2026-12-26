import { useEffect, useRef, type RefObject } from 'react';

// Keeps where an element was scrolled while it's hidden, as the steps that set a host up are
// while New project shows the project after them (see HostSetupSteps), and puts it back as the
// element shows again: Chromium shows one that was scrolled near its end a pixel short of
// where it was.
//
// One KeptScroll keeps one element's, made by useKeptScroll for the component that calls it.
export class KeptScroll {
  private readonly element: HTMLElement;
  private readonly sizes = new ResizeObserver(() => this.resized());
  // Where the element was scrolled as it last showed, and whether it's hidden now.
  private top: number;
  private hidden = false;

  constructor(element: HTMLElement) {
    this.element = element;
    this.top = element.scrollTop;
    this.sizes.observe(element);
    element.addEventListener('scroll', this.scrolled);
  }

  // A ref for the element to keep it for.
  static useKeptScroll(): RefObject<HTMLDivElement | null> {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
      if (!ref.current) return;
      const kept = new KeptScroll(ref.current);
      return () => kept.stop();
    }, []);
    return ref;
  }

  private stop() {
    this.sizes.disconnect();
    this.element.removeEventListener('scroll', this.scrolled);
  }

  private readonly scrolled = () => {
    if (!this.hidden) this.top = this.element.scrollTop;
  };

  // The element's size changed. It has none while it's hidden.
  private resized() {
    const shows = this.element.clientHeight > 0;
    if (this.hidden && shows) this.element.scrollTop = this.top;
    this.hidden = !shows;
  }
}
