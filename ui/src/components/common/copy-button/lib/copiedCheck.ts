import { useEffect, useRef, useState } from 'react';

// The check a CopyButton shows in place of its icon once a copy has worked.
export class CopiedCheck {
  // How long the check stays after a copy, in ms: long enough to notice, short enough
  // that a second copy reads as a second one.
  private static readonly SHOWN_MS = 1400;

  // Whether the check shows (shown), for the button that calls it, and show, which shows
  // it for its time from now, from the start again if it's showing already.
  static useCopiedCheck() {
    const [shown, setShown] = useState(false);
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    function show() {
      setShown(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setShown(false), CopiedCheck.SHOWN_MS);
    }

    return { shown, show };
  }
}
