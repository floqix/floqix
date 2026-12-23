import { Folder, FolderOff } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { PriorityIcon } from '@/pages/tasks-dashboard-review/components/PriorityIcon';
import { PriorityMenu } from '@/pages/tasks-dashboard-review/components/PriorityMenu';
import { ProjectMenu } from '@/pages/tasks-dashboard-review/components/ProjectMenu';
import { StatusIcon } from '@/pages/tasks-dashboard-review/components/StatusIcon';
import { StatusMenu } from '@/pages/tasks-dashboard-review/components/StatusMenu';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';

// A task's row in option A's table, a field in each column, as Jira's list has them: a
// checkbox that selects it (selected, onSelect), its key, its name, which opens it
// (onOpen), its project, its status and its priority, each a cell you click to change it
// from a menu (onChange), as Jira edits a field in its cell, and the day it was made.
//
// Its look: a 40px row with a hairline under it, the checkbox showing while you point at
// the row or once it's checked; the key in 12px grey, the name in 13px medium near-black,
// underlined while you point at it, and the cells in 12px with their icons. A selected
// row keeps the 7% fill; pointing at another tints it 4%.
interface TableRowProps {
  task: DemoTask;
  selected: boolean;
  onSelect: (selected: boolean) => void;
  onOpen: () => void;
  onChange: (changes: Partial<Omit<DemoTask, 'id'>>) => void;
}

export function TableRow({ task, selected, onSelect, onOpen, onChange }: TableRowProps) {
  const key = TaskFields.key(task);
  const ProjectIcon = task.projectId === null ? FolderOff : Folder;

  function handleCheckedChange(checked: boolean | 'indeterminate') {
    onSelect(checked === true);
  }

  function handleOpen() {
    onOpen();
  }

  return (
    <tr className={`group/row h-10 border-b border-divider ${selected ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
      <td className="pl-2">
        <span className={`flex ${selected ? '' : 'opacity-0 group-hover/row:opacity-100 has-[:focus-visible]:opacity-100'}`}>
          <Checkbox checked={selected} onCheckedChange={handleCheckedChange} aria-label={`Select ${key}`} />
        </span>
      </td>
      <td className="text-small text-muted-foreground tabular-nums">{key}</td>
      <td className="pr-3">
        <button
          type="button"
          onClick={handleOpen}
          className="block max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
        >
          {task.name.trim() || 'New task'}
        </button>
      </td>
      <td>
        <ProjectMenu label={`Project of ${key}`} projectId={task.projectId} look="cell" onChange={(projectId) => onChange({ projectId })}>
          <ProjectIcon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="truncate">{SampleTasks.projectName(task.projectId)}</span>
        </ProjectMenu>
      </td>
      <td>
        <StatusMenu label={`Status of ${key}`} status={task.status} look="cell" onChange={(status) => onChange({ status })}>
          <StatusIcon status={task.status} />
          <span className="truncate">{TaskFields.statusLabel(task.status)}</span>
        </StatusMenu>
      </td>
      <td>
        <PriorityMenu label={`Priority of ${key}`} priority={task.priority} look="cell" onChange={(priority) => onChange({ priority })}>
          <PriorityIcon priority={task.priority} />
          <span className="truncate">{TaskFields.priorityLabel(task.priority)}</span>
        </PriorityMenu>
      </td>
      <td className="text-small text-muted-foreground tabular-nums">{TaskFields.createdLabel(task)}</td>
    </tr>
  );
}
