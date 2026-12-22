import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';

// A session's row in a demo's sidebar, drawn as SidebarTab draws it: its mark
// (StatusMark: working, or an answer you haven't opened, unread) and its title, in a row
// tinted 7% while its chat is open (selected) and 4% while you point at it, its title
// semibold and near-black while unread. A click opens its chat (onOpen).
interface DemoSessionRowProps {
  title: string;
  selected: boolean;
  working: boolean;
  unread: boolean;
  onOpen: () => void;
}

export function DemoSessionRow({ title, selected, working, unread, onOpen }: DemoSessionRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-current={selected || undefined}
      onClick={handleClick}
      className={[
        'relative flex h-8 w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-lg pr-2.5 pl-1.5 text-left text-label outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <StatusMark working={working} unread={unread} />
      <span className={`min-w-0 flex-1 truncate ${unread ? 'font-semibold text-foreground' : ''}`}>{title}</span>
    </button>
  );
}
