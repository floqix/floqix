import { useEffect, useState } from 'react';

// Whether a ResizablePanel that opens and closes is sliding in or out, so that its width
// moves over the slide only then, and a drag of its edge or a window that changes width
// moves it at once.
export class PanelSlide {
  // How long it slides for, in ms, with a little to spare: the slide itself takes 300ms.
  private static readonly SLIDE_MS = 400;

  // Whether the panel is sliding: from the moment open changes until a little after the
  // slide ends.
  static useSliding(open: boolean) {
    const [shownOpen, setShownOpen] = useState(open);
    const [sliding, setSliding] = useState(false);
    if (open !== shownOpen) {
      setShownOpen(open);
      setSliding(true);
    }

    useEffect(() => {
      if (!sliding) return;
      const timer = window.setTimeout(() => setSliding(false), PanelSlide.SLIDE_MS);
      return () => window.clearTimeout(timer);
    }, [sliding, shownOpen]);

    return sliding;
  }
}
