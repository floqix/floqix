import { Folder, FolderOff } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { PriorityIcon } from '@/components/tasks-page/components/PriorityIcon';
import { PriorityMenu } from '@/components/tasks-page/components/PriorityMenu';
import { ProjectMenu } from '@/components/tasks-page/components/ProjectMenu';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { StatusMenu } from '@/components/tasks-page/components/StatusMenu';
import { TaskFields } from '@/components/tasks-page/lib/taskFields';
import type { Project, Task } from '@/lib/bridge';

// A task's row in the Tasks page's table, a field in each column, as Jira's list has
// them: a checkbox that selects it (selected, onSelect), its ID, its name, or "New task"
// while it has none, which opens its page (onOpen), its project (from projects), its
// status and its priority, each a cell you click to change it from a menu (onChange), as
// Jira edits a field in its cell, and the day it was made.
//
// Its look: a 40px row with a hairline under it, the checkbox showing while you point at
// the row, while it has the keyboard's focus or once it's selected; the ID in 12px grey,
// the name in 13px medium near-black, underlined while you point at it, and the cells in
// 12px with their icons. A selected row keeps a 7% tint; pointing at another tints it 4%.
// Where the table is narrower than 42rem, the ID and the day hide, their columns
// narrowed to nothing (see ColumnLayout), and the status and the priority each show their
// icon alone while their column is narrower than 72px, too narrow for a word beside it.
interface TaskRowProps {
  task: Task;
  projects: Project[];
  selected: boolean;
  onSelect: (selected: boolean) => void;
  onOpen: () => void;
  onChange: (changes: Partial<Omit<Task, 'id'>>) => void;
}

export function TaskRow({ task, projects, selected, onSelect, onOpen, onChange }: TaskRowProps) {
  const displayId = TaskFields.displayId(task);
  const projectName = TaskFields.projectName(task.projectId, projects);
  const ProjectIcon = projects.some((project) => project.id === task.projectId) ? Folder : FolderOff;
  const statusLabel = TaskFields.statusLabel(task.status);
  const priorityLabel = TaskFields.priorityLabel(task.priority);

  function handleCheckedChange(state: boolean | 'indeterminate') {
    onSelect(state === true);
  }

  function handleOpen() {
    onOpen();
  }

  function handleProjectChange(projectId: number | null) {
    onChange({ projectId });
  }

  function handleStatusChange(status: Task['status']) {
    onChange({ status });
  }

  function handlePriorityChange(priority: Task['priority']) {
    onChange({ priority });
  }

  return (
    <tr className={`group/row h-10 border-b border-divider ${selected ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
      <td className="pl-2">
        <span className={`flex ${selected ? '' : 'opacity-0 group-hover/row:opacity-100 has-[:focus-visible]:opacity-100'}`}>
          <Checkbox checked={selected} onCheckedChange={handleCheckedChange} aria-label={`Select ${displayId}`} />
        </span>
      </td>
      <td className="overflow-hidden text-small whitespace-nowrap text-muted-foreground tabular-nums @max-2xl:invisible">{displayId}</td>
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
        <ProjectMenu label={`Project of ${displayId}: ${projectName}`} projects={projects} projectId={task.projectId} onChange={handleProjectChange}>
          <ProjectIcon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="truncate">{projectName}</span>
        </ProjectMenu>
      </td>
      <td>
        <div className="@container">
          <StatusMenu label={`Status of ${displayId}: ${statusLabel}`} status={task.status} onChange={handleStatusChange}>
            <StatusIcon status={task.status} />
            <span className="truncate @max-[4.5rem]:hidden">{statusLabel}</span>
          </StatusMenu>
        </div>
      </td>
      <td>
        <div className="@container">
          <PriorityMenu label={`Priority of ${displayId}: ${priorityLabel}`} priority={task.priority} onChange={handlePriorityChange}>
            <PriorityIcon priority={task.priority} />
            <span className="truncate @max-[4.5rem]:hidden">{priorityLabel}</span>
          </PriorityMenu>
        </div>
      </td>
      <td className="overflow-hidden text-small whitespace-nowrap text-muted-foreground tabular-nums @max-2xl:invisible">{TaskFields.createdLabel(task)}</td>
    </tr>
  );
}
