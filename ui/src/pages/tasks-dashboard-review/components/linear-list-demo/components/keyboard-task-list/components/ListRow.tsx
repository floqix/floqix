import { Folder, FolderOff } from '@mynaui/icons-react';
import { PriorityIcon } from '@/pages/tasks-dashboard-review/components/PriorityIcon';
import { StatusIcon } from '@/pages/tasks-dashboard-review/components/StatusIcon';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';

// A task's row in option B's list, as Linear draws an issue's: its priority, its key,
// its status, its name, the start of its description, its project and the day it was
// made, all on one 36px line. The row the keyboard is on (focused) has the 4% tint, and
// pointing at a row puts the keyboard there (onPoint), as in Linear; a selected row
// (selected) keeps the 7% fill. A click opens the task (onOpen).
//
// Its look: the icons at 14px, the key in 12px light grey, the name in 13px medium
// near-black, the description in 12px grey, taking what's left and cut short with …, the
// project in 11px grey with its folder, and the date in 11px light grey at the row's end.
interface ListRowProps {
  task: DemoTask;
  focused: boolean;
  selected: boolean;
  onPoint: () => void;
  onOpen: () => void;
}

export function ListRow({ task, focused, selected, onPoint, onOpen }: ListRowProps) {
  const ProjectIcon = task.projectId === null ? FolderOff : Folder;

  function handlePointerEnter() {
    onPoint();
  }

  function handleClick() {
    onOpen();
  }

  return (
    <div
      data-task-id={task.id}
      aria-selected={selected}
      onPointerEnter={handlePointerEnter}
      onClick={handleClick}
      className={[
        'flex h-9 cursor-pointer items-center gap-2.5 rounded-md px-2',
        selected ? 'bg-interactive-active' : focused ? 'bg-interactive-hover' : '',
      ].join(' ')}
    >
      <PriorityIcon priority={task.priority} />
      <span className="w-10 shrink-0 text-small text-passive tabular-nums">{TaskFields.key(task)}</span>
      <StatusIcon status={task.status} />
      <span className="max-w-[45%] shrink-0 truncate text-control font-medium text-foreground">{task.name.trim() || 'New task'}</span>
      <span className="min-w-0 flex-1 truncate text-small text-muted-foreground">{task.description}</span>
      <span className="flex max-w-28 shrink-0 items-center gap-1 text-caption text-muted-foreground">
        <ProjectIcon size={12} aria-hidden="true" className="shrink-0" />
        <span className="truncate">{SampleTasks.projectName(task.projectId)}</span>
      </span>
      <span className="w-11 shrink-0 text-right text-caption text-passive tabular-nums">{TaskFields.createdLabel(task)}</span>
    </div>
  );
}
