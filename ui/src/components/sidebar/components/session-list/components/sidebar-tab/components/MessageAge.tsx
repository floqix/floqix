// Adapted from the reference design's age of a session's last message in its sidebar,
// and its terse and compact time formats; see THIRD_PARTY_NOTICES.md. Modified from the
// original: taking a Date.now() time, and keeping itself up to date as the time passes.

import { useEffect, useState } from 'react';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// How long ago something was, as briefly as a sidebar row has room for: "now" for the
// first minute, then "12m", "3h", "2d".
function terse(age: number) {
  if (age < MINUTE) return 'now';
  if (age < HOUR) return `${Math.floor(age / MINUTE)}m`;
  if (age < DAY) return `${Math.floor(age / HOUR)}h`;
  return `${Math.floor(age / DAY)}d`;
}

// The same in words, for the tooltip: "just now", "12m ago", "3h ago", "2d ago".
function inWords(age: number) {
  return age < MINUTE ? 'just now' : `${terse(age)} ago`;
}

// How long until the label next changes: at the next whole minute, hour or day of the
// age, a moment after it so the label has moved on.
function untilChange(age: number) {
  const step = age < HOUR ? MINUTE : age < DAY ? HOUR : DAY;
  return step - (age % step) + 50;
}

// How long since you last sent the tab's agent a message (at, a Date.now() time). While
// the agent works on it, that's how long it has been at it. It shows at the right of the
// row: 10px digits of even width in the faint grey (passive), 8px in from the row's end
// and centred on it, with "Last message 12m ago" as its tooltip. It moves on by itself
// as the time passes. It makes way for the row's trash button (see SidebarTab.css),
// hiding at once while you point at the row with a mouse or keyboard focus is anywhere
// in it (the row's data-tab-row), so the tooltip doesn't get to show; and for the grip
// while the row is dragged to another place (data-reordering, from ReorderList).
const MAKES_WAY =
  '[@media(hover:hover)_and_(pointer:fine)]:in-[[data-tab-row]:hover]:opacity-0 in-[[data-tab-row]:has(:focus-visible)]:opacity-0 in-[[data-reordering]]:opacity-0';

interface MessageAgeProps {
  at: number;
}

export function MessageAge({ at }: MessageAgeProps) {
  const [now, setNow] = useState(() => Date.now());
  const age = Math.max(0, now - at);

  // A new message starts the count again from now.
  useEffect(() => setNow(Date.now()), [at]);

  useEffect(() => {
    const timer = setTimeout(() => setNow(Date.now()), untilChange(age));
    return () => clearTimeout(timer);
  }, [age]);

  return (
    <time
      dateTime={new Date(at).toISOString()}
      title={`Last message ${inWords(age)}`}
      className={`absolute inset-y-0 right-2 flex items-center text-micro whitespace-nowrap text-passive tabular-nums ${MAKES_WAY}`}
    >
      {terse(age)}
    </time>
  );
}
