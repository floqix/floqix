import { useLayoutEffect, useState, type RefObject } from 'react';

// How wide the frame is that a demo's window is drawn in.
export class FrameWidth {
  // The width of the element in frame, in px, measured before the page paints, and again as it
  // changes; 0 until then.
  static useFrameWidth(frame: RefObject<HTMLElement | null>) {
    const [width, setWidth] = useState(0);
    useLayoutEffect(() => {
      const element = frame.current;
      if (!element) return;
      const measure = () => setWidth(element.clientWidth);
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => observer.disconnect();
    }, [frame]);
    return width;
  }
}
