import { useState, type ReactNode } from 'react';
import { Plus } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { UnreadCount } from '@/components/sidebar/components/UnreadCount';
import { TaskMark } from '@/pages/tasks-review/components/TaskMark';
import type { DemoTask } from '@/pages/tasks-review/lib/interfaces/DemoTask';

// A task's row in option B's Tasks section, drawn as a project's row is (see
// ProjectItem), with the sessions Claude works on it in (children) under it, 14px in,
// while it's open and has any (hasSessions). Its chevron folds them away and brings them
// back; a click on the rest of the row opens the task's ticket (onOpen), and the row is
// tinted 7% while it's open (selected); and the + at its end starts Claude on it in
// another session (onNewSession). Where the task stands shows in its mark (TaskMark),
// after the chevron.
// While answers you haven't opened wait in its sessions (unread, how many), its title is
// semibold and near-black, with their number after it, as a project's name is.
interface TicketItemProps {
  title: string;
  status: DemoTask['status'];
  selected: boolean;
  unread: number;
  hasSessions: boolean;
  onOpen: () => void;
  onNewSession: () => void;
  children: ReactNode;
}

export function TicketItem({ title, status, selected, unread, hasSessions, onOpen, onNewSession, children }: TicketItemProps) {
  const [open, setOpen] = useState(true);

  function handleToggle() {
    setOpen(!open);
  }

  function handleOpen() {
    onOpen();
  }

  function handleNewSession() {
    onNewSession();
  }

  return (
    <div className="flex flex-col">
      <div
        className={[
          'group/ticket relative flex h-8 w-full shrink-0 items-center rounded-lg',
          selected
            ? 'bg-interactive-active'
            : 'has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
        ].join(' ')}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${title}'s sessions`}
          onClick={handleToggle}
          className="flex h-8 shrink-0 cursor-pointer items-center pl-2.5 text-muted-foreground outline-none hover:text-foreground"
        >
          <CollapseChevron open={open} animated />
        </button>
        <button
          type="button"
          aria-current={selected || undefined}
          onClick={handleOpen}
          className={[
            'flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-1 pr-[34px] text-left text-label font-medium outline-none',
            selected ? 'text-foreground' : 'text-muted-foreground group-hover/ticket:text-foreground',
          ].join(' ')}
        >
          <TaskMark status={status} />
          <span className={`min-w-0 flex-1 truncate ${unread > 0 ? 'font-semibold text-foreground' : ''}`}>{title}</span>
          {unread > 0 && <UnreadCount count={unread} />}
        </button>
        <span className="absolute inset-y-0 right-1 flex items-center">
          <IconButton label={`New session on ${title}`} tooltip="New session" onClick={handleNewSession}>
            <Plus size={14} aria-hidden="true" />
          </IconButton>
        </span>
      </div>
      {open && hasSessions && <div className="ml-3.5 flex flex-col gap-0.5 py-1">{children}</div>}
    </div>
  );
}
