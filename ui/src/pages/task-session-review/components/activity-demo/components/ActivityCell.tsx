import { TimeAgo } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/message-age/lib/timeAgo';
import { SessionIndicator } from '@/pages/task-session-review/components/SessionIndicator';
import { SessionTooltip } from '@/pages/task-session-review/components/SessionTooltip';
import type { SessionCellProps } from '@/pages/task-session-review/lib/interfaces/SessionCellProps';
import { SessionState } from '@/pages/task-session-review/lib/sessionState';

// Option C's cell: the session's indicator, then what Claude is doing there, such as
// "Editing parser.ts", what it asks of you, or how long ago it answered (see
// SessionState.activity), in 12px, truncated where it doesn't fit: medium near-black while
// the session waits on you, as its title in the sidebar stands out then, and grey
// otherwise, near-black while you point at it. It's a button drawn as the row's other
// cells are, and its tooltip has the words in full, with the time.
export function ActivityCell({ session, displayId, onOpen }: SessionCellProps) {
  const sentAge = TimeAgo.useAge(session.lastMessageAt);
  const answerAge = TimeAgo.useAge(session.answeredAt ?? session.lastMessageAt);
  const activity = SessionState.activity(session, answerAge);

  function handleClick() {
    onOpen();
  }

  return (
    <SessionTooltip state={activity} detail={`Last message ${TimeAgo.inWords(sentAge)}. Click to open the session`}>
      <button
        type="button"
        aria-label={`Open the session on ${displayId}: ${activity}`}
        onClick={handleClick}
        className="group/session flex h-7 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
      >
        <SessionIndicator session={session} />
        <span className={`truncate tabular-nums ${SessionState.needsYou(session) ? 'font-medium text-foreground' : 'text-muted-foreground group-hover/session:text-foreground'}`}>
          {activity}
        </span>
      </button>
    </SessionTooltip>
  );
}
