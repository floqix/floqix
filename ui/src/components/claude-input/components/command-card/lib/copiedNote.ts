import { useEffect, useState } from 'react';

// "Copied" on a button that copies something, said for a moment after a copy, as on a
// command's card (see CommandCard), as long as a copy button's check stays (see
// CopyButton).
export class CopiedNote {
  // How long "Copied" stays, in ms.
  private static readonly SHOWN_MS = 1400;

  // Whether the button says "Copied" now, and what sets that: true for a copy, which
  // goes back to false after a moment by itself, or false at once.
  static useCopiedNote(): [boolean, (copied: boolean) => void] {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
      if (!copied) return undefined;
      const timer = setTimeout(() => setCopied(false), CopiedNote.SHOWN_MS);
      return () => clearTimeout(timer);
    }, [copied]);
    return [copied, setCopied];
  }
}
