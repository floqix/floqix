import { Circle } from '@mynaui/icons-react';
import type { Task } from '@/lib/bridge';
import { TaskDeleteButton } from '@/pages/tasks-dashboard-review/components/TaskDeleteButton';

// A task on option A's Tasks page, drawn as a skill on the Skills page is (see SkillRow):
// the task's mark, the empty ring of its row in the sidebar, its name, or "New task"
// while it has none, and under it the start of its description, or "No description." in
// light grey. A click opens the task (onOpen). Pointing at it shows the trash at its end
// (TaskDeleteButton), which deletes it after asking (onDelete).
//
// Its look: 8px in and 10px above and below, 8px corners, the name in 13px medium
// near-black and the line under it in 11px grey, cut short with … to one line, and the
// 4% fill while pointed at or focused.
interface TaskListRowProps {
  task: Task;
  onOpen: () => void;
  onDelete: () => void;
}

export function TaskListRow({ task, onOpen, onDelete }: TaskListRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <div className="group/row relative flex rounded-md has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover">
      <button
        type="button"
        onClick={handleClick}
        className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 rounded-md py-2.5 pr-10 pl-2 text-left outline-none"
      >
        <span aria-hidden="true" className="flex h-5 shrink-0 items-center">
          <Circle size={12} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} className="text-passive" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-control font-medium text-foreground">{task.name.trim() || 'New task'}</span>
          <span className={`truncate text-caption ${task.description.trim() ? 'text-muted-foreground' : 'text-passive'}`}>
            {task.description.trim() || 'No description.'}
          </span>
        </span>
      </button>
      <span className="absolute inset-y-0 right-2 flex items-center opacity-0 group-hover/row:opacity-100 group-has-[:focus-visible]/row:opacity-100">
        <TaskDeleteButton onDelete={onDelete} />
      </span>
    </div>
  );
}
