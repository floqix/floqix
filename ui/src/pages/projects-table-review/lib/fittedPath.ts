import { useLayoutEffect, useRef, useState } from 'react';

// As much of a folder's path as an element has room for: all of it, or after a … as many whole
// folders from its end as fit, as in …\code\web-shop, as the end is what tells one project's
// folder from another's.
export class FittedPath {
  // A ref for the element, which has the path on one line, and what to show in it, fitted before
  // the window paints, and again as the element changes width and once the app's fonts have loaded.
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

  // The longest ending of path that fits in element, in its font, or where none does, the last
  // folder, which is for the element to truncate.
  private static fit(path: string, element: HTMLElement) {
    const endings = FittedPath.endingsOf(path);
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return path;
    const { font, letterSpacing } = getComputedStyle(element);
    context.font = font;
    context.letterSpacing = letterSpacing;
    // A pixel to spare, as the canvas and the page round a text's width differently.
    return endings.find((ending) => context.measureText(ending).width < element.clientWidth - 1) ?? endings[endings.length - 1];
  }

  // The path, then what's left of it from each separator on, after a ….
  private static endingsOf(path: string) {
    const separators = [...path.matchAll(/[\\/]/g)].map(({ index }) => index).filter((index) => index > 0);
    return [path, ...separators.map((index) => `…${path.slice(index)}`)];
  }
}
