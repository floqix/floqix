// A row of a demo's sidebar that opens a page (label), drawn as the app's Tasks and Hosts rows
// are: selected while its page is open. In the list of projects (inList), it starts where their
// names do, past their chevrons.
interface PageRowProps {
  label: string;
  selected?: boolean;
  inList?: boolean;
  onOpen: () => void;
}

export function PageRow({ label, selected = false, inList = false, onOpen }: PageRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'flex h-8 shrink-0 cursor-pointer items-center rounded-lg pr-1 text-left text-label font-medium outline-none',
        inList ? 'pl-8' : 'mx-2 pl-2.5',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="truncate">{label}</span>
    </button>
  );
}
