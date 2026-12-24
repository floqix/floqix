import { createRef, useLayoutEffect, useState } from 'react';

// Keeps an element at least as tall as it was, so what's under it doesn't move while what
// it shows changes under your eyes, as an opened row's does as you point along a graph.
export class HeldHeight {
  // The element, which its component gives this as its ref.
  readonly element = createRef<HTMLDivElement>();
  private height?: number;

  // The height for the component that calls it, made once for it, measured whenever it
  // isn't held (held).
  static useHeldHeight(held: boolean) {
    const [height] = useState(() => new HeldHeight());
    useLayoutEffect(() => {
      if (!held) height.measure();
    });
    return height;
  }

  // The least the element's height may be, in px, while it's held, or none.
  least(held: boolean) {
    return held ? this.height : undefined;
  }

  private measure() {
    this.height = this.element.current?.offsetHeight;
  }
}
