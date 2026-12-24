import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import type { SessionState } from '@/lib/sessionStates';
import { HostWords } from '../lib/hostWords';
import type { DemoSession } from '../lib/interfaces/DemoSession';

// What needs you first, as the Tasks page sorts its Session column.
const ORDER: SessionState[] = ['asking', 'failed', 'unread', 'working', 'waiting'];

// A host's sessions in a few pixels: how many there are in each state worth a look, each
// after the indicator the sidebar has for it, or how many there are when none is.
interface SessionCountsProps {
  sessions: DemoSession[];
}

export function SessionCounts({ sessions }: SessionCountsProps) {
  const counts = ORDER.map((state) => ({ state, count: sessions.filter((session) => session.state === state).length })).filter((each) => each.count > 0);
  if (counts.length === 0) return <span className="pl-0.5 text-small text-passive">{sessions.length ? `${sessions.length} idle` : 'None'}</span>;

  return (
    <span className="flex items-center gap-1.5">
      {counts.map(({ state, count }) => (
        <span key={state} title={`${count} · ${HostWords.STATES[state]}`} className="flex items-center text-small text-foreground tabular-nums">
          <StatusIndicator state={state} />
          <span aria-hidden="true">{count}</span>
          <span className="sr-only">{`${count} ${HostWords.STATES[state]}`}</span>
        </span>
      ))}
    </span>
  );
}
