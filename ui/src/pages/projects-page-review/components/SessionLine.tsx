import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import type { Tab } from '@/lib/bridge';
import { ConcurrencyLimitWords } from '@/lib/concurrencyLimitWords';
import { SessionStates } from '@/lib/sessionStates';
import { SessionWords } from '@/lib/sessionWords';
import { TimeAgo } from '@/lib/timeAgo';
import type { DemoSessions } from '../lib/demoSessions';

// A session on a demo's page (session), a button that opens its chat, drawn as in the panel of
// the Hosts page: its indicator, its title, semibold while something in it waits for you, and at
// its end what Claude is doing there, or where it is in line, or, when there's nothing new in it,
// how long ago you last sent a message there.
interface SessionLineProps {
  demo: DemoSessions;
  session: Tab;
}

export function SessionLine({ demo, session }: SessionLineProps) {
  const age = TimeAgo.useAge(session.lastMessageAt ?? 0);
  const state = SessionStates.of(session);
  const inLine = demo.positionInLineOf(session);
  const needsYou = state === 'asking' || state === 'unread';

  function handleClick() {
    demo.selectTab(session.id);
  }

  function words() {
    if (inLine) return ConcurrencyLimitWords.position(inLine.position);
    if (state === 'read' && session.lastMessageAt !== undefined) return TimeAgo.inWords(age);
    return SessionWords.withTime(session, age);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex h-8 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-left text-control text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <StatusIndicator state={state} positionInLine={inLine} />
      <span className={`min-w-0 flex-1 truncate ${needsYou ? 'font-semibold' : ''}`}>{session.title}</span>
      <span className="shrink-0 text-small text-muted-foreground">{words()}</span>
    </button>
  );
}
