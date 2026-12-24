import { Folder, FolderOff } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { PriorityIcon } from '@/components/tasks-page/components/PriorityIcon';
import { PriorityMenu } from '@/components/tasks-page/components/PriorityMenu';
import { ProjectMenu } from '@/components/tasks-page/components/ProjectMenu';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { StatusMenu } from '@/components/tasks-page/components/StatusMenu';
import { TaskMenu } from '@/components/tasks-page/components/task-row/components/TaskMenu';
import type { Project, Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';
import type { DemoSession } from '@/pages/task-session-review/lib/interfaces/DemoSession';
import type { SessionColumn } from '@/pages/task-session-review/lib/interfaces/SessionColumn';

// A task's row in a demo's table, drawn as the app's TaskRow is, with the option's cell in
// its column (column): what the option shows of the session that picked the task up
// (session), whose click opens it (onOpenSession), or nothing while none has. Where the
// option's column takes Created's place, the ID says the day when you point at it.
interface DemoRowProps {
  task: Task;
  session: DemoSession | undefined;
  column: SessionColumn;
  projects: Project[];
  selected: boolean;
  onSelect: (selected: boolean) => void;
  onOpen: () => void;
  onOpenSession: () => void;
  onChange: (changes: Partial<Omit<Task, 'id'>>) => void;
  onDelete: () => void;
}

export function DemoRow({ task, session, column, projects, selected, onSelect, onOpen, onOpenSession, onChange, onDelete }: DemoRowProps) {
  const { place, Cell } = column;
  const displayId = TaskFields.displayId(task);
  const created = TaskFields.createdLabel(task);
  const projectName = TaskFields.projectName(task.projectId, projects);
  const ProjectIcon = projects.some((project) => project.id === task.projectId) ? Folder : FolderOff;
  const statusLabel = TaskFields.statusLabel(task.status);
  const priorityLabel = TaskFields.priorityLabel(task.priority);
  const sessionCell = session && <Cell session={session} displayId={displayId} onOpen={onOpenSession} />;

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
      <td>
        <span className={`flex justify-center ${selected ? '' : 'opacity-0 group-hover/row:opacity-100 has-[:focus-visible]:opacity-100'}`}>
          <Checkbox checked={selected} onCheckedChange={handleCheckedChange} aria-label={`Select ${displayId}`} />
        </span>
      </td>
      <td className="pl-1.5">
        <span className="flex h-7 items-center justify-end">
          <span
            title={place === 'before-name' ? undefined : `Created ${created}`}
            className="min-w-0 flex-1 truncate text-small text-muted-foreground tabular-nums @max-2xl:hidden"
          >
            {displayId}
          </span>
          {place === 'before-name' && sessionCell}
        </span>
      </td>
      <td className="pr-3 pl-1.5">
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
      {place === 'last' ? (
        <td>{sessionCell}</td>
      ) : (
        <td className="pl-1.5 @max-2xl:invisible">
          <span className="block truncate text-small text-muted-foreground tabular-nums">{created}</span>
        </td>
      )}
      <td>
        <span className="flex justify-center">
          <TaskMenu task={task} onEdit={handleOpen} onStatusChange={handleStatusChange} onDelete={onDelete} />
        </span>
      </td>
    </tr>
  );
}
