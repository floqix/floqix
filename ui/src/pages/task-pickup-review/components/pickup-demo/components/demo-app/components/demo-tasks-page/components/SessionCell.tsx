import { TimeAgo } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/message-age/lib/timeAgo';
import { StatusIndicator } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-indicator/StatusIndicator';
import type { DemoSession } from '@/pages/task-pickup-review/lib/interfaces/DemoSession';

// The Session cell of a task that Claude has started on (displayId, such as T-3), as the
// review of that column recommends it: the task's session (session) as the sidebar shows
// it, with what Claude is doing in it (StatusIndicator) and how long since its last
// message. A click opens its chat (onOpen).
//
// Its look: a cell you click, as the table's others (see FieldMenu), with the time in grey,
// which turns into Open while you point at it. The two share one spot, as wide as the wider
// one, so the cell doesn't change size.
interface SessionCellProps {
  displayId: string;
  session: DemoSession;
  onOpen: () => void;
}

export function SessionCell({ displayId, session, onOpen }: SessionCellProps) {
  const age = TimeAgo.useAge(session.sentAt);

  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-label={`Open the session of ${displayId}`}
      onClick={handleClick}
      className="group/session flex h-7 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <span className="flex w-3.5 shrink-0 justify-center">
        <StatusIndicator working={session.working} unread={session.unread} />
      </span>
      <span className="grid text-left whitespace-nowrap">
        <span className="col-start-1 row-start-1 text-muted-foreground tabular-nums group-hover/session:invisible group-focus-visible/session:invisible">
          {TimeAgo.terse(age)}
        </span>
        <span className="invisible col-start-1 row-start-1 text-foreground group-hover/session:visible group-focus-visible/session:visible">Open</span>
      </span>
    </button>
  );
}
