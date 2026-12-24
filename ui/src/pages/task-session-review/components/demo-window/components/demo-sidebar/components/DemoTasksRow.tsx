// The Tasks row of a demo's sidebar, drawn as the app's TasksRow, which shows only while
// Tasks is turned on in Settings: it opens the Tasks page (onOpen), and is selected while
// that page, or one opened from it, is open (selected).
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
