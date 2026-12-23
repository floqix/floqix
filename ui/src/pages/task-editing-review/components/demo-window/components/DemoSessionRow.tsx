import { useState } from 'react';
import { MessageAge } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/message-age/MessageAge';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';

// A session's row in a demo's sidebar, drawn as SidebarTab draws a seen session's: the
// small grey dot (StatusMark), its title, and how long since you sent it a message
// (minutesAgo; see MessageAge), in a row tinted 7% while its chat is open (selected) and
// 4% while you point at it. A click opens its chat (onOpen). It has no trash or menu, as
// only the Tasks section works in the demos.
interface DemoSessionRowProps {
  title: string;
  minutesAgo: number;
  selected: boolean;
  onOpen: () => void;
}

export function DemoSessionRow({ title, minutesAgo, selected, onOpen }: DemoSessionRowProps) {
  const [sentAt] = useState(() => Date.now() - minutesAgo * 60_000);

  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-current={selected || undefined}
      onClick={handleClick}
      className={[
        'relative flex h-8 w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-lg pr-[36px] pl-1.5 text-left text-label outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <StatusMark />
      <span className="min-w-0 flex-1 truncate">{title}</span>
      <MessageAge at={sentAt} />
    </button>
  );
}
