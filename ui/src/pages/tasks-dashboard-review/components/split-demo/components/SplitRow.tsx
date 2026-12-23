import type { Task } from '@/lib/bridge';
import { TaskDeleteButton } from '@/pages/tasks-dashboard-review/components/TaskDeleteButton';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';

// A task in option D's list, at the left of the Tasks page: its name, or "New task" while
// it has none, and under it the project it's for. A click opens the task beside the list
// (onOpen); while it's open there (selected), the row keeps the 7% fill. Pointing at it
// shows the trash at its end (TaskDeleteButton), which deletes it after asking
// (onDelete).
//
// Its look is a skill's row on the Skills page (see SkillRow): 8px in and 8px above and
// below, 8px corners, the name in 13px medium near-black and the project in 11px grey,
// each cut short with … to one line, and the 4% fill while pointed at or focused.
interface SplitRowProps {
  task: Task;
  selected: boolean;
  onOpen: () => void;
  onDelete: () => void;
}

export function SplitRow({ task, selected, onOpen, onDelete }: SplitRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <div
      className={[
        'group/row relative flex rounded-md',
        selected ? 'bg-interactive-active' : 'has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <button
        type="button"
        aria-current={selected || undefined}
        onClick={handleClick}
        className="flex min-w-0 flex-1 cursor-pointer flex-col py-2 pr-9 pl-2 text-left outline-none"
      >
        <span className="truncate text-control font-medium text-foreground">{task.name.trim() || 'New task'}</span>
        <span className="truncate text-caption text-muted-foreground">{SampleTasks.groupName(task.projectId)}</span>
      </button>
      <span className="absolute inset-y-0 right-1 flex items-center opacity-0 group-hover/row:opacity-100 group-has-[:focus-visible]/row:opacity-100">
        <TaskDeleteButton onDelete={onDelete} />
      </span>
    </div>
  );
}
