import { useEffect, useRef } from 'react';

// Whether an element is on screen, for a demo that goes on only while you look at it.
export class OnScreen {
  // Calls onChange as the element that the ref it returns is on comes on screen, and as it goes.
  // onChange stays the same function until it's to be called afresh.
  static useOnScreen<T extends Element>(onChange: (onScreen: boolean) => void) {
    const ref = useRef<T>(null);
    useEffect(() => {
      if (!ref.current) return;
      const observer = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting));
      observer.observe(ref.current);
      return () => observer.disconnect();
    }, [onChange]);
    return ref;
  }
}
