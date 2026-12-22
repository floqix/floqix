import type { ReactNode } from 'react';
import { PanelRight } from '@mynaui/icons-react';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';

// A session's chat in a demo's panel, drawn small: what began it (first), such as your
// message or a task's ticket; under it, while Claude works (working), its spinner and
// "Working…", and once it has answered, its answer (reply); and the text box at the foot,
// which takes nothing here. The side panel's button sits in the panel's top right corner,
// drawn but doing nothing, as in the app.
interface DemoChatProps {
  first: ReactNode;
  working: boolean;
  reply?: string;
}

export function DemoChat({ first, working, reply }: DemoChatProps) {
  return (
    <>
      <span aria-hidden="true" className="absolute top-2 right-2 grid size-7 place-items-center text-muted-foreground">
        <PanelRight size={14} />
      </span>
      <div className="mx-auto flex min-h-0 w-full max-w-[560px] flex-1 flex-col gap-4 overflow-y-auto px-6 pt-10 pb-4 [scrollbar-width:none]">
        {first}
        {working && (
          <p className="flex items-center gap-1 text-reply text-chat-muted">
            <StatusMark working />
            Working…
          </p>
        )}
        {reply && <p className="text-reply text-foreground">{reply}</p>}
      </div>
      <div className="mx-auto w-full max-w-[580px] shrink-0 px-4 pb-3">
        <div className="rounded-[18px] border border-border bg-card px-4 pt-3 pb-9 text-prompt text-passive">Message the agent</div>
      </div>
    </>
  );
}
