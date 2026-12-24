import type { ReactNode } from 'react';
import { Folder, FolderOff } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { PriorityIcon } from '@/components/tasks-page/components/PriorityIcon';
import { PriorityMenu } from '@/components/tasks-page/components/PriorityMenu';
import { ProjectMenu } from '@/components/tasks-page/components/ProjectMenu';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { StatusMenu } from '@/components/tasks-page/components/StatusMenu';
import { TaskFields } from '@/components/tasks-page/lib/taskFields';
import type { OptionRowProps } from '@/pages/task-edit-review/lib/OptionRowProps';

// A task's row, drawn as the app's TaskRow draws it, but for what the options change: what
// its name's cell holds (name), and a narrow cell at its end (end), for an option that has
// one. Its checkbox and its menus sit over the rest of the row, so an option may make the
// whole row open the task without covering them.
interface DemoRowProps extends Omit<OptionRowProps, 'onOpen' | 'onDelete'> {
  name: ReactNode;
  end?: ReactNode;
}

export function DemoRow({ task, projects, selected, name, end, onSelect, onChange }: DemoRowProps) {
  const displayId = TaskFields.key(task);
  const projectName = TaskFields.projectName(task.projectId, projects);
  const ProjectIcon = projects.some((project) => project.id === task.projectId) ? Folder : FolderOff;
  const statusLabel = TaskFields.statusLabel(task.status);
  const priorityLabel = TaskFields.priorityLabel(task.priority);

  function handleCheckedChange(state: boolean | 'indeterminate') {
    onSelect(state === true);
  }

  return (
    <tr className={`group/row relative h-10 border-b border-divider ${selected ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
      <td className="pl-2">
        <span className={`relative z-10 flex w-fit ${selected ? '' : 'opacity-0 group-hover/row:opacity-100 has-[:focus-visible]:opacity-100'}`}>
          <Checkbox checked={selected} onCheckedChange={handleCheckedChange} aria-label={`Select ${displayId}`} />
        </span>
      </td>
      <td className="overflow-hidden text-small whitespace-nowrap text-muted-foreground tabular-nums @max-2xl:invisible">{displayId}</td>
      <td className="pr-3">{name}</td>
      <td>
        <span className="relative z-10 flex w-fit max-w-full">
          <ProjectMenu label={`Project of ${displayId}: ${projectName}`} projects={projects} projectId={task.projectId} onChange={(projectId) => onChange({ projectId })}>
            <ProjectIcon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            <span className="truncate">{projectName}</span>
          </ProjectMenu>
        </span>
      </td>
      <td>
        <span className="relative z-10 flex w-fit max-w-full">
          <StatusMenu label={`Status of ${displayId}: ${statusLabel}`} status={task.status} onChange={(status) => onChange({ status })}>
            <StatusIcon status={task.status} />
            <span className="truncate @max-xl:hidden">{statusLabel}</span>
          </StatusMenu>
        </span>
      </td>
      <td>
        <span className="relative z-10 flex w-fit max-w-full">
          <PriorityMenu label={`Priority of ${displayId}: ${priorityLabel}`} priority={task.priority} onChange={(priority) => onChange({ priority })}>
            <PriorityIcon priority={task.priority} />
            <span className="truncate @max-xl:hidden">{priorityLabel}</span>
          </PriorityMenu>
        </span>
      </td>
      <td className="overflow-hidden text-small whitespace-nowrap text-muted-foreground tabular-nums @max-2xl:invisible">{TaskFields.createdLabel(task)}</td>
      {end && <td>{end}</td>}
    </tr>
  );
}
