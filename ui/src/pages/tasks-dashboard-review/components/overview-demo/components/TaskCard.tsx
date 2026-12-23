import { Folder, FolderOff } from '@mynaui/icons-react';
import type { Task } from '@/lib/bridge';
import { TaskDeleteButton } from '@/pages/tasks-dashboard-review/components/TaskDeleteButton';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';

// A task in option C's grid of cards: its name, or "New task" while it has none, up to
// four lines of its description, or "No description." in light grey, and at its foot the
// project it's for, with its folder. A click opens the task (onOpen). Pointing at it
// shows the trash in its top right corner (TaskDeleteButton), which deletes it after
// asking (onDelete).
//
// Its look: a white card with a card's hairline for an edge and a 1px line of shadow
// under it, 10px corners, 12px of padding, the name in 13px medium near-black, the
// description in 11px grey and the project in 11px light grey, lifting with a soft shadow
// while pointed at. The cards in a row are as tall as each other.
interface TaskCardProps {
  task: Task;
  onOpen: () => void;
  onDelete: () => void;
}

export function TaskCard({ task, onOpen, onDelete }: TaskCardProps) {
  const Icon = task.projectId === null ? FolderOff : Folder;

  function handleClick() {
    onOpen();
  }

  return (
    <div className="group/card relative flex">
      <button
        type="button"
        onClick={handleClick}
        className="flex w-full cursor-pointer flex-col gap-1 rounded-[10px] border border-border bg-card p-3 pr-9 text-left shadow-elevation-sm outline-none hover:shadow-popover focus-visible:shadow-popover"
      >
        <span className="text-control font-medium text-foreground">{task.name.trim() || 'New task'}</span>
        <span className={`line-clamp-4 flex-1 text-caption ${task.description.trim() ? 'text-muted-foreground' : 'text-passive'}`}>
          {task.description.trim() || 'No description.'}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-caption text-passive">
          <Icon size={12} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{SampleTasks.groupName(task.projectId)}</span>
        </span>
      </button>
      <span className="absolute top-2 right-2 flex opacity-0 group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100">
        <TaskDeleteButton onDelete={onDelete} />
      </span>
    </div>
  );
}
