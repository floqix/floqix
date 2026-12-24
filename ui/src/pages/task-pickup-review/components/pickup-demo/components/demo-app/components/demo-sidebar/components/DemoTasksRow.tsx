// The sidebar's Tasks row in a demo, drawn as the app's own (TasksRow), which shows only
// once Tasks is turned on in Settings: a 32px row of 14px medium grey text, 8px under what's
// over it, whose click opens the Tasks page (onOpen), tinted 7% with near-black text while
// that page is open, or one opened from it (selected), and 4% while you point at it.
interface DemoTasksRowProps {
  selected: boolean;
  onOpen: () => void;
}

export function DemoTasksRow({ selected, onOpen }: DemoTasksRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'mx-2 mt-2 flex h-8 shrink-0 cursor-pointer items-center rounded-lg pr-1 pl-2.5 text-left text-label font-medium outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="truncate">Tasks</span>
    </button>
  );
}
