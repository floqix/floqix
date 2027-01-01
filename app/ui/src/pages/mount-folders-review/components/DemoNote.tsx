import type { ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// What a demo shows once its dialog has gone, in the middle of its frame, in 13px grey: what came of
// it (children), and, where there's one, a button (action) that does what onAction does.
interface DemoNoteProps {
  children: ReactNode;
  action?: string;
  onAction?: () => void;
}

export function DemoNote({ children, action, onAction }: DemoNoteProps) {
  return (
    <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-control text-pretty text-muted-foreground [overflow-wrap:anywhere]">
      <p className="max-w-[420px]">{children}</p>
      {action && (
        <button type="button" onClick={onAction} className={DIALOG_BUTTONS_SMALL.secondary}>
          {action}
        </button>
      )}
    </div>
  );
}
