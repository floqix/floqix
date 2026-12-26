// Adapted from the reference design's age of a session's last message in its sidebar;
// see THIRD_PARTY_NOTICES.md. Modified from the original: taking a Date.now() time, and
// keeping itself up to date as the time passes (see TimeAgo).

import { AgeWords } from '@/lib/ageWords';
import { TimeAgo } from '@/lib/timeAgo';

// How long since you last sent a message in the tab (at, a Date.now() time). While Claude
// works on it, that's how long it has been at it. It shows at the right of the row: 10px
// digits of even width in the faint grey (passive), 8px in from the row's end and centred
// on it, with "Last message 12m ago" as its tooltip. It moves on by itself as the time
// passes (TimeAgo). It makes way for the row's trash button (see SidebarTab.css), hiding
// at once while you point at the row with a mouse or keyboard focus is anywhere in it
// (the row's data-tab-row), so the tooltip doesn't get to show; and for the grip icon
// while the row is dragged to another position (data-reordering, from ReorderList).
const MAKES_WAY =
  '[@media(hover:hover)_and_(pointer:fine)]:in-[[data-tab-row]:hover]:opacity-0 in-[[data-tab-row]:has(:focus-visible)]:opacity-0 in-[[data-reordering]]:opacity-0';

interface MessageAgeProps {
  at: number;
}

export function MessageAge({ at }: MessageAgeProps) {
  const age = TimeAgo.useAge(at);

  return (
    <time
      dateTime={new Date(at).toISOString()}
      title={`Last message ${AgeWords.inWords(age)}`}
      className={`absolute inset-y-0 right-2 flex items-center text-micro whitespace-nowrap text-passive tabular-nums ${MAKES_WAY}`}
    >
      {AgeWords.terse(age)}
    </time>
  );
}
