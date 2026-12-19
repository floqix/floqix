import { useLayoutEffect, useRef, useState } from 'react';
import { ReducedMotion } from '../../../lib/reducedMotion';

// A popup's body that changes what it holds, such as its fields for a list of checks,
// changing height smoothly rather than at once.
export class HeightMorph {
  // The ease of what arrives, as the app's popups come in.
  private static readonly EASE = 'cubic-bezier(0.23,1,0.32,1)';

  // A ref for the element whose height should follow what it holds: each time key
  // changes, its height goes from what it was to what it is now over 220ms, on the ease
  // the app's popups come in on, clipping what's in it on the way. Under reduced motion it
  // changes at once. The ref keeps the element, so it follows an element that's made
  // again, such as a popup's that opens again.
  static useHeightMorph<T extends HTMLElement>(key: unknown) {
    const [element, setElement] = useState<T | null>(null);
    // The element's height, kept as it changes, so a change of what it holds has the
    // height from before it.
    const last = useRef<number | undefined>(undefined);

    useLayoutEffect(() => {
      if (!element) return undefined;
      last.current = element.getBoundingClientRect().height;
      const observer = new ResizeObserver(() => {
        last.current = element.getBoundingClientRect().height;
      });
      observer.observe(element);
      return () => observer.disconnect();
    }, [element]);

    useLayoutEffect(() => {
      if (!element) return undefined;
      const before = last.current;
      const now = element.getBoundingClientRect().height;
      last.current = now;
      if (before === undefined || Math.abs(before - now) < 1 || ReducedMotion.now()) return undefined;
      const animation = element.animate([{ height: `${before}px` }, { height: `${now}px` }], { duration: 220, easing: HeightMorph.EASE });
      return () => animation.cancel();
    }, [element, key]);

    return setElement;
  }
}
