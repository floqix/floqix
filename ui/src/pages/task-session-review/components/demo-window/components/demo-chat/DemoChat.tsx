import { ChevronLeft, Spinner } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { DemoSession } from '@/pages/task-session-review/lib/interfaces/DemoSession';
import { PermissionCard } from './components/PermissionCard';

// A session's chat in a demo's panel, drawn small: the message that asked Claude to work
// on the task, in the grey bubble the chat gives yours, then Claude's answer so far, or in
// red the error that stopped it, and while Claude works, the step it's on beside a
// spinner. At the foot is the text box, which takes nothing here, or in its place the
// command that Claude asks to run (PermissionCard), which goes ahead or not as you answer
// (onAllow, onDeny). Where the demo has no room for its sidebar, a bar at the top has
// Tasks, which goes back to the table (onBack).
interface DemoChatProps {
  session: DemoSession;
  onAllow: () => void;
  onDeny: () => void;
  onBack: () => void;
}

export function DemoChat({ session, onAllow, onDeny, onBack }: DemoChatProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  function handleBack() {
    onBack();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center px-2 @min-[62rem]/demo:hidden">
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Tasks
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
        <div className="mx-auto flex max-w-[640px] flex-col gap-4 px-6 pt-8 pb-4">
          <p className="max-w-[78%] self-end rounded-[10px] bg-secondary px-3 py-2.5 text-reply whitespace-pre-wrap text-foreground">{session.message}</p>
          {session.reply && <p className={`text-reply text-pretty ${session.failed ? 'text-destructive' : 'text-foreground'}`}>{session.reply}</p>}
          {session.step && (
            <p className="flex items-center gap-2 text-small text-chat-muted">
              <Spinner ref={spin} size={12} stroke={2} aria-hidden="true" className="shrink-0" />
              {session.step}
            </p>
          )}
        </div>
      </div>
      <div className="mx-auto w-full max-w-[640px] shrink-0 px-4 pb-4">
        {session.command ? (
          <PermissionCard command={session.command} onAllow={onAllow} onDeny={onDeny} />
        ) : (
          <div className="rounded-[18px] border border-border bg-card px-4 pt-3 pb-9 text-prompt text-muted-foreground">Message Claude</div>
        )}
      </div>
    </div>
  );
}
