import { Fragment, useLayoutEffect, useRef, type ReactNode } from 'react';
import { ThinkingRow } from '@/components/claude-input/components/message-list/components/thinking-row/ThinkingRow';
import { SignedInLine } from '@/components/claude-input/components/message-list/components/turn/components/SignedInLine';
import { UserMessage } from '@/components/claude-input/components/message-list/components/turn/components/user-message/UserMessage';
import { WorkedFor } from '@/components/claude-input/components/message-list/components/turn/components/WorkedFor';
import { DemoHost } from '../../../lib/demoHost';
import type { DemoSession } from '../../../lib/interfaces/DemoSession';
import type { DemoTurn } from '../../../lib/interfaces/DemoTurn';
import { DemoTextBox } from './DemoTextBox';

// The chat of a session in a demo, drawn with the chat's own parts: the option's banner across
// its top (banner), the conversation, which stays at its end, each stopped turn ending in what
// the option has there (endingOf), and the text box, which sends to the session (onSend) but
// for while the app can't reach the host, named then (offlineName).
interface DemoChatProps {
  session: DemoSession;
  banner?: ReactNode;
  offlineName: string | undefined;
  endingOf: (turn: DemoTurn) => ReactNode;
  onSend: (text: string) => void;
}

export function DemoChat({ session, banner, offlineName, endingOf, onSend }: DemoChatProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // What comes at the end of the conversation, or grows there, stays in view.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const toEnd = () => list.scrollTo({ top: list.scrollHeight });
    toEnd();
    const observer = new ResizeObserver(toEnd);
    for (const child of list.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-label={`Chat: ${session.title}`} className="flex h-[500px] min-w-70 flex-1 flex-col">
      {banner}
      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="flex flex-col gap-2.5">
          {session.turns.map((turn, index) => (
            <Fragment key={index}>
              <UserMessage text={turn.prompt} at={turn.startedAt} restored />
              {turn.resent && <SignedInLine account={DemoHost.ACCOUNT} />}
              {turn.state === 'working' && <ThinkingRow startedAt={turn.startedAt} stepText={turn.begun && !turn.resent && index === 0 ? 'Running npm run build' : undefined} />}
              {turn.state === 'stopped' && (
                <>
                  <WorkedFor durationMs={turn.begun ? 94_000 : 2_000} />
                  {endingOf(turn)}
                </>
              )}
              {turn.state === 'done' && (
                <>
                  <WorkedFor durationMs={48_000} />
                  <p className="pb-6 text-reply text-foreground">{turn.reply}</p>
                </>
              )}
            </Fragment>
          ))}
        </div>
      </div>
      <DemoTextBox offlineName={offlineName} onSend={onSend} />
    </section>
  );
}
