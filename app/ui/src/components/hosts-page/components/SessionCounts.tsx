import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import type { Tab } from '@/lib/bridge';
import type { SessionState } from '@/lib/session-state/sessionState';
import { SessionStates } from '@/lib/session-state/sessionStates';

// The states worth a look, what needs you first, as the Tasks page sorts its sessions, with
// how a tooltip and a screen reader say how many are in each.
const STATES: { state: SessionState; words: (count: number) => string }[] = [
  { state: SessionStates.ASKING, words: (count) => `${count} ${count === 1 ? 'needs' : 'need'} your input` },
  { state: SessionStates.FAILED, words: (count) => `${count} stopped on an error` },
  { state: SessionStates.UNREAD, words: (count) => `${count} unread` },
  { state: SessionStates.WORKING, words: (count) => `${count} working` },
  { state: SessionStates.WAITING, words: (count) => `${count} waiting ${count === 1 ? 'its' : 'their'} turn` },
];

// A host's sessions (sessions) in little room: how many there are in each state worth a
// look, after the indicator the sidebar has for it, or, when there's none, how many
// sessions there are, in light grey.
interface SessionCountsProps {
  sessions: Tab[];
}

export function SessionCounts({ sessions }: SessionCountsProps) {
  const counts = STATES.map(({ state, words }) => {
    const count = sessions.filter((session) => SessionStates.of(session) === state).length;
    return { state, count, words: words(count) };
  }).filter((each) => each.count > 0);
  if (counts.length === 0) return <span className="text-small text-passive tabular-nums">{sessions.length || 'None'}</span>;

  return (
    <span className="-ml-1 flex items-center gap-1.5">
      {counts.map(({ state, count, words }) => (
        <span key={state.text} title={words} className="flex items-center text-small text-foreground tabular-nums">
          <StatusIndicator state={state} />
          <span aria-hidden="true">{count}</span>
          <span className="sr-only">{words}</span>
        </span>
      ))}
    </span>
  );
}
