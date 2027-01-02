import type { ReactNode } from 'react';
import { ArrowUp, Plus } from '@mynaui/icons-react';

// What Floqix's window shows in a demo while it's open: the sidebar, where there's room for it, and
// beside it a new session's chat, with a banner at its top while there is one. Only the banner can be
// used.
interface SessionViewProps {
  banner?: ReactNode;
}

export function SessionView({ banner }: SessionViewProps) {
  return (
    <div className="flex min-h-0 flex-1 pr-2 pb-2 pl-2 @min-[600px]:pl-0">
      <div aria-hidden="true" className="hidden w-44 shrink-0 flex-col gap-0.5 px-2 text-label text-muted-foreground @min-[600px]:flex">
        <span className="px-2.5 py-1.5 text-control">Sessions</span>
        <span className="truncate rounded-lg bg-interactive-active px-2.5 py-1.5 text-foreground">Session 1</span>
        <span className="truncate px-2.5 py-1.5">Session 2</span>
        <span className="mt-auto px-2.5 py-1.5">Skills</span>
        <span className="px-2.5 py-1.5">Settings</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col rounded-[12px] bg-background p-3">
        {banner}
        <div aria-hidden="true" className="flex min-h-0 flex-1 items-center justify-center">
          <div className="flex w-full max-w-[460px] flex-col gap-3 rounded-[18px] border border-border bg-card px-4 py-3">
            <p className="truncate text-prompt text-passive">Explain how this project is structured</p>
            <div className="flex items-center justify-between text-muted-foreground">
              <Plus size={14} />
              <span className="grid size-7 place-items-center rounded-full bg-status-quiet text-on-dark">
                <ArrowUp size={14} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
