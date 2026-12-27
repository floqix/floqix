import { useLayoutEffect, useRef, useState } from 'react';
import { PathEndings } from './pathEndings';

// As much of a path as an element has room for: all of it, or its longest ending that fits (see
// PathEndings), where an ellipsis at its end would leave only how it starts.
export class FittedPath {
  // Measures the paths, for every element, once there's one.
  private static readonly measure = document.createElement('canvas').getContext('2d');

  // A ref for the element, which has all of the path on one line and cuts off what it has no
  // room for, and what to show in its place (shown): fitted before the window paints, again as
  // the element changes width, and once the app's fonts have loaded.
  static useFittedPath(path: string) {
    const ref = useRef<HTMLSpanElement>(null);
    const [shown, setShown] = useState(path);

    useLayoutEffect(() => {
      const element = ref.current;
      if (!element) return undefined;
      const fit = () => setShown(FittedPath.fit(path, element));
      fit();
      const observer = new ResizeObserver(fit);
      observer.observe(element);
      document.fonts.addEventListener('loadingdone', fit);
      return () => {
        observer.disconnect();
        document.fonts.removeEventListener('loadingdone', fit);
      };
    }, [path]);

    return { ref, shown };
  }

  // What of path fits in element: all of it while nothing is cut off, or the longest ending that
  // fits, in its font. That leaves a pixel to spare, as the canvas and the page round a text's
  // width differently.
  private static fit(path: string, element: HTMLElement) {
    const { measure } = FittedPath;
    if (!measure || element.scrollWidth <= element.clientWidth) return path;
    const { font, letterSpacing } = getComputedStyle(element);
    measure.font = font;
    measure.letterSpacing = letterSpacing;
    return PathEndings.longest(path, (ending) => measure.measureText(ending).width < element.clientWidth - 1);
  }
}
