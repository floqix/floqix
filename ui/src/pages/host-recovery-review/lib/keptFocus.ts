import { createRef, useEffect, useState } from 'react';

// Keeps the keyboard's place in a region when the button that has the focus goes, as many of
// these do once they're pressed: the focus then goes to a part of it that stays (fallback), such
// as the host's row, or without one, to the region itself, so Tab goes on from there rather than
// from the top of the page.
export class KeptFocus<Region extends HTMLElement, Fallback extends HTMLElement = Region> {
  readonly region = createRef<Region>();
  readonly fallback = createRef<Fallback>();
  private last: EventTarget | null = null;

  // One for the component that calls it, which gives region and fallback to its elements.
  static useKeptFocus<Region extends HTMLElement, Fallback extends HTMLElement = Region>() {
    const [focus] = useState(() => new KeptFocus<Region, Fallback>());

    useEffect(() => {
      const region = focus.region.current;
      region?.addEventListener('focusin', focus.note);
      return () => region?.removeEventListener('focusin', focus.note);
    }, [focus]);

    // After every render, as any may have taken the button away.
    useEffect(() => focus.restore());
    return focus;
  }

  private readonly note = (event: FocusEvent) => {
    this.last = event.target;
  };

  // Puts the focus back in the region if it went with what had it, and nothing else took it.
  private restore() {
    if (!(this.last instanceof Element) || this.last.isConnected || document.activeElement !== document.body) return;
    (this.fallback.current ?? this.region.current)?.focus({ preventScroll: true });
  }
}
