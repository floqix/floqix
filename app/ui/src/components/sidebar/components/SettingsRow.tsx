
// The sidebar's Settings row, the last at its foot, under the Performance row: a click
// opens the Settings page in the panel beside the sidebar, in the chat's place (see
// SettingsPage), and reports through onOpen. While the page is open, the row is
// selected (selected), as a session's row is while you're in its chat, and screen
// readers hear it as the current page. Opening a session takes you back to its chat.
//
// Its look is the Performance row's (see PerformanceRow), 8px over the sidebar's
// bottom edge: a 32px row of 14px medium grey text, 10px in, whose text darkens as you
// point at it, tinted 4% with a mouse or keyboard focus, and selected, the 7% tint and
// near-black text.
interface SettingsRowProps {
  selected: boolean;
  onOpen: () => void;
}

export function SettingsRow({ selected, onOpen }: SettingsRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'mx-2 mb-2 flex h-8 shrink-0 cursor-pointer items-center rounded-lg pr-1 pl-2.5 text-left text-label font-medium outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="truncate">Settings</span>
    </button>
  );
}
