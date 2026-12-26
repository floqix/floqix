import { UserMessage } from '@/components/claude-input/components/message-list/components/turn/components/user-message/UserMessage';
import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import type { Tab } from '@/lib/bridge';
import { SessionStates } from '@/lib/sessionStates';
import { SessionWords } from '@/lib/sessionWords';
import type { DemoSessions } from '../../../lib/demoSessions';

// The chat of the session you opened in a demo (session), which stands for the app's own: what
// you last asked there, what Claude is doing about it, or where its answer would be, and an empty
// text box.
interface DemoChatProps {
  demo: DemoSessions;
  session: Tab;
}

export function DemoChat({ demo, session }: DemoChatProps) {
  const { lastMessageAt, title } = session;
  const state = SessionStates.of(session);

  return (
    <section aria-label={`Chat: ${title}`} className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-6 [scrollbar-width:thin]">
        {lastMessageAt !== undefined && (
          <div className="centre-column flex flex-col gap-4">
            <UserMessage text={title} at={lastMessageAt} restored />
            <p className="flex items-center gap-1.5 text-control text-muted-foreground">
              <StatusIndicator state={state} positionInLine={demo.positionInLineOf(session)} />
              {state === 'read' ? "Claude's answer, as the chat has it now" : SessionWords.of(session)}
            </p>
          </div>
        )}
      </div>
      <div className="px-4 pb-4">
        <p className="centre-column rounded-2xl border border-border bg-card px-4 py-3 text-prompt text-muted-foreground">Message Claude</p>
      </div>
    </section>
  );
}
