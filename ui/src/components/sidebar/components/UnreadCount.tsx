// How many sessions under a project or a sidebar heading are unread, or wait on you to
// allow something (count), at the right end of its row, before its buttons, as the user
// picked in a design review. It shows while the row is open as well as folded.
//
// Its look: 11px regular digits of even width in the sidebar's grey, in a 16px slot so
// one digit or two sit alike. Its row says the number to screen readers itself, so they
// skip this.
interface UnreadCountProps {
  count: number;
}

export function UnreadCount({ count }: UnreadCountProps) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center text-caption font-normal text-muted-foreground tabular-nums"
    >
      {count}
    </span>
  );
}
