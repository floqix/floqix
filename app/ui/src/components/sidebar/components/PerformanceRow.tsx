
// The sidebar's Performance row, at its foot over the Settings row: a click opens the
// Performance page in the panel beside the sidebar, in the chat's place (see
// PerformanceMonitor), and reports through onOpen. While the page is open, the row is
// selected (selected), as a session's row is while you're in its chat, and screen
// readers hear it as the current page. Opening a session takes you back to its chat.
//
// Its look is the Sessions and Projects headings' (see SectionHeading) without the
// chevron, as the user asked, as nothing folds under it: a 32px row of 14px medium grey
// text, 10px in, 2px over the Settings row, whose text darkens as you point at it, tinted
// 4% with a mouse or keyboard focus. Selected, it takes a 7% tint and near-black text.
interface PerformanceRowProps {
  selected: boolean;
  onOpen: () => void;
}

export function PerformanceRow({ selected, onOpen }: PerformanceRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'mx-2 mb-0.5 flex h-8 shrink-0 cursor-pointer items-center rounded-lg pr-1 pl-2.5 text-left text-label font-medium outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="truncate">Performance</span>
    </button>
  );
}
