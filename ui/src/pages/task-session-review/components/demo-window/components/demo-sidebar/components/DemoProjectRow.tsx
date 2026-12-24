import type { ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { UnreadCount } from '@/components/sidebar/components/UnreadCount';

// A project in a demo's sidebar, drawn as the app's ProjectItem is, without its + and ⋮:
// its row, whose click folds its sessions away or brings them back (onToggle), and under
// it, while it's open (open), the sessions (children). While any of them wait on you
// (unread, how many), its name is semibold and near-black with their number after it.
interface DemoProjectRowProps {
  name: string;
  open: boolean;
  unread: number;
  onToggle: () => void;
  children: ReactNode;
}

export function DemoProjectRow({ name, open, unread, onToggle, children }: DemoProjectRowProps) {
  function handleToggle() {
    onToggle();
  }

  return (
    <div className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        aria-label={unread > 0 ? `Toggle ${name} sessions, ${unread} unread` : `Toggle ${name} sessions`}
        onClick={handleToggle}
        className="flex h-8 w-full shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-label font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        <CollapseChevron open={open} animated />
        <span className={`min-w-0 flex-1 truncate ${unread > 0 ? 'font-semibold text-foreground' : ''}`}>{name}</span>
        {unread > 0 && <UnreadCount count={unread} />}
      </button>
      {open && <div className="ml-3.5 flex flex-col gap-0.5 py-1">{children}</div>}
    </div>
  );
}
