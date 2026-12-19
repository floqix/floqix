// The sidebar's Settings row, under the Performance row at its foot, drawn as that row
// is: a 32px row of 14px medium grey text, 10px in, whose text darkens as you point at
// it, tinted 4% with a mouse or keyboard focus, and selected (open), the 7% tint and
// near-black text. A click reports through onOpen. It sits 2px under the Performance row,
// as the rows over it sit, so it takes back 6px of the 8px that row keeps under itself
// as the last row.
interface SettingsRowProps {
  open: boolean;
  onOpen: () => void;
}

export function SettingsRow({ open, onOpen }: SettingsRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-current={open ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'mx-2 -mt-1.5 mb-2 flex h-8 shrink-0 cursor-pointer items-center rounded-lg pr-1 pl-2.5 text-left text-label font-medium outline-none',
        open
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="truncate">Settings</span>
    </button>
  );
}
