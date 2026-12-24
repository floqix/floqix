import { TimeAgo } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/message-age/lib/timeAgo';
import { SessionIndicator } from '@/pages/task-session-review/components/SessionIndicator';
import { SessionTooltip } from '@/pages/task-session-review/components/SessionTooltip';
import type { SessionCellProps } from '@/pages/task-session-review/lib/interfaces/SessionCellProps';
import { SessionState } from '@/pages/task-session-review/lib/sessionState';

// Option A's cell: a 28px button with the session's indicator in it, tinted 4% while you
// point at it, as the row's other cells are. Its tooltip says what the indicator means, and
// that a click opens the session.
export function IndicatorCell({ session, displayId, onOpen }: SessionCellProps) {
  const state = SessionState.inWords(session, TimeAgo.useAge(session.lastMessageAt));

  function handleClick() {
    onOpen();
  }

  return (
    <SessionTooltip state={state} detail="Click to open the session">
      <button
        type="button"
        aria-label={`Open the session on ${displayId}: ${state}`}
        onClick={handleClick}
        className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
      >
        <SessionIndicator session={session} />
      </button>
    </SessionTooltip>
  );
}
