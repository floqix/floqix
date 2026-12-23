import { PanelRight } from '@mynaui/icons-react';

// A session's chat in a demo's panel, drawn small: the message you sent (message), as the
// chat draws yours, a grey bubble at the right, up to 80% of the column, then Claude's
// answer (reply), both in the reply's 14px text, or neither, for a new project's first
// session, which waits for your first message; and the text box at the foot, which takes
// nothing here. The side panel's button sits in the panel's top right corner, drawn but
// doing nothing, as in the app.
interface DemoChatProps {
  message?: string;
  reply?: string;
}

export function DemoChat({ message, reply }: DemoChatProps) {
  return (
    <>
      <span aria-hidden="true" className="absolute top-2 right-2 grid size-7 place-items-center text-muted-foreground">
        <PanelRight size={14} />
      </span>
      <div className="mx-auto flex min-h-0 w-full max-w-[560px] flex-1 flex-col gap-4 overflow-y-auto px-6 pt-10 pb-4 [scrollbar-width:none]">
        {message && <p className="max-w-[80%] self-end rounded-2xl bg-secondary px-3.5 py-2 text-reply text-foreground">{message}</p>}
        {reply && <p className="text-reply text-foreground">{reply}</p>}
      </div>
      <div className="mx-auto w-full max-w-[580px] shrink-0 px-4 pb-3">
        <div className="rounded-[18px] border border-border bg-card px-4 pt-3 pb-9 text-prompt text-passive">Message the agent</div>
      </div>
    </>
  );
}
