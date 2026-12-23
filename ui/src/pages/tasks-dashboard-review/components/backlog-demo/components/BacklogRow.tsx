import { ArrowDown, ArrowUp, Folder, FolderOff, GripVertical } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import type { ReorderHandle } from '@/lib/interfaces/ReorderHandle';
import { PriorityIcon } from '@/pages/tasks-dashboard-review/components/PriorityIcon';
import { StatusIcon } from '@/pages/tasks-dashboard-review/components/StatusIcon';
import { StatusMenu } from '@/pages/tasks-dashboard-review/components/StatusMenu';
import { TaskDeleteButton } from '@/pages/tasks-dashboard-review/components/TaskDeleteButton';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';

// A task's row in option C's backlog, as a work item's in Jira's backlog: a grip, its key,
// its status, a menu that changes it (onChange), its name, which opens it (onOpen) and
// where a drag that ranks it starts (dragHandle, from ReorderList, with reordering and
// reorderable), its project and its priority. Pointing at it shows an arrow that moves it
// up into Up next or down into the backlog (move, onMove), and the trash (onDelete).
//
// Its look: a 40px row with 8px corners, tinted 4% while you point at it or drag it; the
// grip and the buttons showing only then; the key in 12px light grey, the name in 13px
// medium near-black, the project in 11px grey with its folder.
interface BacklogRowProps {
  task: DemoTask;
  reordering: boolean;
  reorderable: boolean;
  dragHandle: ReorderHandle;
  move: 'up' | 'down' | null;
  onMove: () => void;
  onOpen: () => void;
  onChange: (changes: Partial<Omit<DemoTask, 'id'>>) => void;
  onDelete: () => void;
}

export function BacklogRow({ task, reordering, reorderable, dragHandle, move, onMove, onOpen, onChange, onDelete }: BacklogRowProps) {
  const { ref: dragRef, ...dragProps } = dragHandle;
  const key = TaskFields.key(task);
  const ProjectIcon = task.projectId === null ? FolderOff : Folder;

  function handleOpen() {
    onOpen();
  }

  function handleMove() {
    onMove();
  }

  return (
    <div className={`group/row relative flex h-10 items-center gap-2 rounded-md pr-1 pl-0.5 ${reordering ? 'bg-interactive-hover' : 'hover:bg-interactive-hover'}`}>
      <span aria-hidden="true" className={`flex w-4 justify-center text-chat-muted ${reordering ? '' : 'opacity-0 group-hover/row:opacity-100'}`}>
        <GripVertical size={14} />
      </span>
      <span className="w-10 shrink-0 text-small text-passive tabular-nums">{key}</span>
      <StatusMenu label={`Status of ${key}`} status={task.status} look="cell" onChange={(status) => onChange({ status })}>
        <StatusIcon status={task.status} />
      </StatusMenu>
      <button
        ref={dragRef}
        type="button"
        {...dragProps}
        onClick={handleOpen}
        className={`min-w-0 flex-1 truncate text-left text-control font-medium text-foreground outline-none ${reorderable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
      >
        {task.name.trim() || 'New task'}
      </button>
      <span className="flex max-w-28 shrink-0 items-center gap-1 text-caption text-muted-foreground">
        <ProjectIcon size={12} aria-hidden="true" className="shrink-0" />
        <span className="truncate">{SampleTasks.projectName(task.projectId)}</span>
      </span>
      <span className="flex w-6 shrink-0 justify-center">
        <PriorityIcon priority={task.priority} />
      </span>
      <span className="flex shrink-0 opacity-0 group-hover/row:opacity-100 group-has-[:focus-visible]/row:opacity-100">
        {move && (
          <IconButton label={move === 'up' ? 'Move it up next' : 'Move it to the backlog'} tooltip={move === 'up' ? 'Up next' : 'Back to the backlog'} onClick={handleMove}>
            {move === 'up' ? <ArrowUp size={14} aria-hidden="true" /> : <ArrowDown size={14} aria-hidden="true" />}
          </IconButton>
        )}
        <TaskDeleteButton onDelete={onDelete} />
      </span>
    </div>
  );
}
