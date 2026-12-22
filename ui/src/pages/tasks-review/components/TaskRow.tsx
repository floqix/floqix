import type { DemoTask } from '@/pages/tasks-review/lib/interfaces/DemoTask';
import { TaskMark } from '@/pages/tasks-review/components/TaskMark';

// A task's row in a demo's Tasks section, drawn as a session's row is (see SidebarTab):
// where it stands (TaskMark) and its title, in a row tinted 7% while the task is open in
// the panel (selected) and 4% while you point at it. Its title is semibold and near-black
// while an answer you haven't opened waits in it (unread), as a session's is, and light
// grey once it's done. A click opens the task (onOpen).
interface TaskRowProps {
  title: string;
  status: DemoTask['status'];
  selected: boolean;
  unread?: boolean;
  onOpen: () => void;
}

export function TaskRow({ title, status, selected, unread = false, onOpen }: TaskRowProps) {
  function handleClick() {
    onOpen();
  }

  let titleLook = '';
  if (unread) titleLook = 'font-semibold text-foreground';
  else if (status === 'done' && !selected) titleLook = 'text-passive';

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
      <TaskMark status={status} />
      <span className={`min-w-0 flex-1 truncate ${titleLook}`}>{title}</span>
    </button>
  );
}
