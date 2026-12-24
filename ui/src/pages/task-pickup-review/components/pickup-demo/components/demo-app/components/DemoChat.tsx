import { ThinkingRow } from '@/components/claude-input/components/message-list/components/thinking-row/ThinkingRow';
import type { DemoSession } from '@/pages/task-pickup-review/lib/interfaces/DemoSession';

// A session's chat in a demo (session): the message it was last sent, in the chat's grey
// bubble at the right, then the app's own row that says Claude is thinking (ThinkingRow),
// until its answer takes its place; and at the foot the text box, drawn but taking nothing.
interface DemoChatProps {
  session: DemoSession;
}

export function DemoChat({ session }: DemoChatProps) {
  return (
    <>
      <div className="mx-auto flex min-h-0 w-full max-w-[600px] flex-1 flex-col gap-4 overflow-y-auto px-6 pt-8 pb-4 [scrollbar-width:none]">
        <p className="max-w-[78%] self-end rounded-[10px] bg-secondary px-3 py-2.5 text-reply wrap-break-word whitespace-pre-wrap text-foreground">
          {session.message}
        </p>
        {session.working ? <ThinkingRow startedAt={session.sentAt} /> : <p className="text-reply text-foreground">{session.reply}</p>}
      </div>
      <div aria-hidden="true" className="mx-auto w-full max-w-[600px] shrink-0 px-4 pb-4">
        <div className="rounded-2xl border border-border bg-card px-5 pt-4 pb-9 text-prompt text-muted-foreground">Message Claude</div>
      </div>
    </>
  );
}
