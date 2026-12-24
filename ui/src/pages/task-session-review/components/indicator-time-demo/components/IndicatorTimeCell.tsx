import { TimeAgo } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/message-age/lib/timeAgo';
import { SessionIndicator } from '@/pages/task-session-review/components/SessionIndicator';
import { SessionTooltip } from '@/pages/task-session-review/components/SessionTooltip';
import type { SessionCellProps } from '@/pages/task-session-review/lib/interfaces/SessionCellProps';
import { SessionState } from '@/pages/task-session-review/lib/sessionState';

// Option B's cell: the session's indicator, then how long ago you sent its last message,
// which is how long Claude has been at it while it works, in the 12px and the grey of the
// row's other small text. It's a button drawn as the row's other cells are, tinted 4%
// while you point at it, when the time turns into Open, as a session's time in the sidebar
// makes way for its trash. The button is as wide as the wider of the two, so it doesn't
// change size. Its tooltip says what the indicator and the time mean.
export function IndicatorTimeCell({ session, displayId, onOpen }: SessionCellProps) {
  const age = TimeAgo.useAge(session.lastMessageAt);
  const state = SessionState.inWords(session, age);

  function handleClick() {
    onOpen();
  }

  return (
    <SessionTooltip state={state} detail={`Last message ${TimeAgo.inWords(age)}`}>
      <button
        type="button"
        aria-label={`Open the session on ${displayId}: ${state}`}
        onClick={handleClick}
        className="group/session flex h-7 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
      >
        <SessionIndicator session={session} />
        <span className="grid text-left whitespace-nowrap">
          <span className="col-start-1 row-start-1 text-muted-foreground tabular-nums group-hover/session:invisible group-focus-visible/session:invisible">
            {TimeAgo.terse(age)}
          </span>
          <span className="invisible col-start-1 row-start-1 text-foreground group-hover/session:visible group-focus-visible/session:visible">Open</span>
        </span>
      </button>
    </SessionTooltip>
  );
}
