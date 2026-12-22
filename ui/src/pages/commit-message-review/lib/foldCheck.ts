import { useLayoutEffect, useState, type RefObject } from 'react';

// Whether a text is taller than the height it's folded to, so that a fold has something to
// hide and its Show more something to show.
export class FoldCheck {
  // Whether the element content refers to is taller than height px, as it's drawn, and
  // again whenever its size changes, as when the panel narrows or the text changes. It
  // measures the content itself, not what holds it, so it says the same while the fold is
  // open.
  static useFolds(content: RefObject<HTMLElement | null>, height: number) {
    const [folds, setFolds] = useState(false);

    useLayoutEffect(() => {
      const element = content.current;
      if (!element) return;
      const check = () => setFolds(element.offsetHeight > height + 2);
      check();
      const observer = new ResizeObserver(check);
      observer.observe(element);
      return () => observer.disconnect();
    }, [content, height]);

    return folds;
  }
}
