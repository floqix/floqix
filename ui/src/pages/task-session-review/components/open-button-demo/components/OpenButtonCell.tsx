import { PageButtons } from '@/components/common/lib/pageButtons';
import { TimeAgo } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/message-age/lib/timeAgo';
import { SessionIndicator } from '@/pages/task-session-review/components/SessionIndicator';
import { SessionTooltip } from '@/pages/task-session-review/components/SessionTooltip';
import type { SessionCellProps } from '@/pages/task-session-review/lib/interfaces/SessionCellProps';
import { SessionState } from '@/pages/task-session-review/lib/sessionState';

// Option D's cell: a page's grey button (PageButtons.SECONDARY_SM) that always says Open,
// with the session's indicator before the word. Its tooltip says what the indicator means.
export function OpenButtonCell({ session, displayId, onOpen }: SessionCellProps) {
  const age = TimeAgo.useAge(session.lastMessageAt);
  const state = SessionState.inWords(session, age);

  function handleClick() {
    onOpen();
  }

  return (
    <SessionTooltip state={state} detail={`Last message ${TimeAgo.inWords(age)}`}>
      <button type="button" aria-label={`Open the session on ${displayId}: ${state}`} onClick={handleClick} className={PageButtons.SECONDARY_SM}>
        <SessionIndicator session={session} />
        Open
      </button>
    </SessionTooltip>
  );
}
