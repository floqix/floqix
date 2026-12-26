import { useEffect, useState } from 'react';

// Whether a ResizablePanel is sliding, as it opens or closes, or as it takes another
// sizing's width, so that its width moves over the slide only then, and a drag of its
// edge or a window that changes width moves it at once.
export class PanelSlide {
  // How long it slides for, in ms, with a little to spare: the slide itself takes 300ms.
  private static readonly SLIDE_MS = 400;

  // Whether the panel is sliding: from the moment open changes, or the sizing it's drawn
  // with, named by its storageKey (sizing; see PanelSizing), until a little after the
  // slide ends.
  static useSliding(open: boolean, sizing: string) {
    const [shown, setShown] = useState({ open, sizing });
    const [sliding, setSliding] = useState(false);
    if (open !== shown.open || sizing !== shown.sizing) {
      setShown({ open, sizing });
      setSliding(true);
    }

    useEffect(() => {
      if (!sliding) return;
      const timer = window.setTimeout(() => setSliding(false), PanelSlide.SLIDE_MS);
      return () => window.clearTimeout(timer);
    }, [sliding, shown]);

    return sliding;
  }
}
