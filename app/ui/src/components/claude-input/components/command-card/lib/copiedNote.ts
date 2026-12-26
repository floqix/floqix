import { useEffect } from 'react';

// "Copied" on a button that copies something, which it says for a moment after a copy,
// as on a command's card (see CommandCard), for as long as a copy button's check stays
// (see CopyButton).
export class CopiedNote {
  // How long "Copied" stays, in ms.
  private static readonly SHOWN_MS = 1400;

  // Takes "Copied" away (hide) a moment after the button starts saying it (shown),
  // unless it has gone before then.
  static useForAMoment(shown: boolean, hide: () => void) {
    useEffect(() => {
      if (!shown) return undefined;
      const timer = setTimeout(hide, CopiedNote.SHOWN_MS);
      return () => clearTimeout(timer);
    }, [shown]);
  }
}
