import type { DragEvent } from 'react';
import type { Task } from '@/lib/bridge';
import { TaskDeleteButton } from '@/pages/tasks-dashboard-review/components/TaskDeleteButton';

// A task on option B's board, a card in its project's column: its name, or "New task"
// while it has none, and up to three lines of its description, or "No description." in
// light grey. A click opens the task (onOpen); dragging it carries its number to another
// column, which moves it there. Pointing at it shows the trash in its top right corner
// (TaskDeleteButton), which deletes it after asking (onDelete).
//
// Its look: a white card with a card's hairline for an edge and a 1px line of shadow
// under it, 8px corners, 12px of padding, the name in 13px medium near-black and the
// description in 11px grey, 4px under it. While pointed at, it lifts with a soft shadow.
interface BoardCardProps {
  task: Task;
  onOpen: () => void;
  onDelete: () => void;
}

export function BoardCard({ task, onOpen, onDelete }: BoardCardProps) {
  function handleClick() {
    onOpen();
  }

  function handleDragStart(event: DragEvent<HTMLButtonElement>) {
    event.dataTransfer.setData('text/plain', String(task.id));
    event.dataTransfer.effectAllowed = 'move';
  }

  return (
    <div className="group/card relative flex">
      <button
        type="button"
        draggable
        onClick={handleClick}
        onDragStart={handleDragStart}
        className="flex w-full cursor-pointer flex-col gap-1 rounded-lg border border-border bg-card p-3 pr-9 text-left shadow-elevation-sm outline-none hover:shadow-popover focus-visible:shadow-popover active:cursor-grabbing"
      >
        <span className="text-control font-medium text-foreground">{task.name.trim() || 'New task'}</span>
        <span className={`line-clamp-3 text-caption ${task.description.trim() ? 'text-muted-foreground' : 'text-passive'}`}>
          {task.description.trim() || 'No description.'}
        </span>
      </button>
      <span className="absolute top-2 right-2 flex opacity-0 group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100">
        <TaskDeleteButton onDelete={onDelete} />
      </span>
    </div>
  );
}
