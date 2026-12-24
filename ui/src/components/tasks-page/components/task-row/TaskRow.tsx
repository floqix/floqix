import { useEffect, useRef, useState } from 'react';
import { Folder, FolderOff } from '@mynaui/icons-react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { Checkbox } from '@/components/common/Checkbox';
import { PriorityIcon } from '@/components/tasks-page/components/PriorityIcon';
import { PriorityMenu } from '@/components/tasks-page/components/PriorityMenu';
import { ProjectMenu } from '@/components/tasks-page/components/ProjectMenu';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { StatusMenu } from '@/components/tasks-page/components/StatusMenu';
import type { Project, Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';
import { TaskMenu } from './components/TaskMenu';

// How long after a task was created its row is new, in ms: as long as ArrivalGlow plays.
const NEW_FOR_MS = 1200;

// A task's row in the Tasks page's table, a field in each column, as Jira's list has
// them: a checkbox that selects it (selected, onSelect), its ID, its name, or "New task"
// while it has none, which opens its page (onOpen), its project (from projects), its
// status and its priority, each a cell you click to change it from a menu (onChange), as
// Jira edits a field in its cell, the day it was created, and a ⋮ whose menu edits the
// task, marks it as done or deletes it (TaskMenu, onDelete).
//
// The row of a task just created lights up once (ArrivalGlow), and its name takes the
// focus, which brings the row into view, wherever sorting and grouping put it. While you
// add tasks by name, the focus stays in the last row instead (see CreateTaskRow).
//
// Its look: a 40px row with a hairline under it, the checkbox showing while you point at
// the row, while it has the keyboard's focus or once it's selected; the ID in 12px grey,
// the name in 13px medium near-black, underlined while you point at it, the cells in 12px
// with their icons, and the ⋮ always showing. Each starts where its column header does
// (see TaskColumns). A selected row keeps a 7% tint; pointing at another tints it 4%.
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
  onDelete: () => void;
}

export function TaskRow({ task, projects, selected, onSelect, onOpen, onChange, onDelete }: TaskRowProps) {
  const displayId = TaskFields.displayId(task);
  const projectName = TaskFields.projectName(task.projectId, projects);
  const ProjectIcon = projects.some((project) => project.id === task.projectId) ? Folder : FolderOff;
  const statusLabel = TaskFields.statusLabel(task.status);
  const priorityLabel = TaskFields.priorityLabel(task.priority);
  const nameRef = useRef<HTMLButtonElement>(null);
  const [glowed, setGlowed] = useState(false);
  // The clock may have been set back since, which puts the task's time ahead of now.
  const isNew = !glowed && Math.abs(Date.now() - task.createdAt) < NEW_FOR_MS;

  useEffect(() => {
    if (isNew && document.activeElement === document.body) nameRef.current?.focus();
  }, [isNew]);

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

  function handleDelete() {
    onDelete();
  }

  function handleGlowEnd() {
    setGlowed(true);
  }

  // The glow goes once it has played, and only a row that has it is relative, for it to
  // fill, as Chromium draws the lines around a selected row lighter when the row is.
  return (
    <tr
      className={[
        'group/row h-10 border-b border-divider',
        isNew ? 'relative' : '',
        selected ? 'bg-interactive-active' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <td>
        {isNew && <ArrivalGlow onEnd={handleGlowEnd} />}
        <span className={`flex justify-center ${selected ? '' : 'opacity-0 group-hover/row:opacity-100 has-[:focus-visible]:opacity-100'}`}>
          <Checkbox checked={selected} onCheckedChange={handleCheckedChange} aria-label={`Select ${displayId}`} />
        </span>
      </td>
      {/* A span in the cell clips the text, here and under Created, rather than the cell:
          Chromium draws the line under a cell that clips its own text lighter than under
          the rest of the row. */}
      <td className="pl-1.5 @max-2xl:invisible">
        <span className="block truncate text-small text-muted-foreground tabular-nums">{displayId}</span>
      </td>
      <td className="pr-3 pl-1.5">
        <button
          ref={nameRef}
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
      <td className="pl-1.5 @max-2xl:invisible">
        <span className="block truncate text-small text-muted-foreground tabular-nums">{TaskFields.createdLabel(task)}</span>
      </td>
      <td>
        <span className="flex justify-center">
          <TaskMenu task={task} onEdit={handleOpen} onStatusChange={handleStatusChange} onDelete={handleDelete} />
        </span>
      </td>
    </tr>
  );
}
