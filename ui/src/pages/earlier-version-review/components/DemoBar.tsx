import type { ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// The line over a demo: what to try (hint), in grey, then anything else the demo needs
// here (children), such as a button for a step that's the maintainers' rather than
// yours, and Start over, which takes the demo back to where it started (onStartOver).
interface DemoBarProps {
  hint: string;
  onStartOver: () => void;
  children?: ReactNode;
}

export function DemoBar({ hint, onStartOver, children }: DemoBarProps) {
  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex min-h-7 items-center gap-3">
      <p className="min-w-0 flex-1 text-small text-muted-foreground">{hint}</p>
      {children}
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
    </div>
  );
}
