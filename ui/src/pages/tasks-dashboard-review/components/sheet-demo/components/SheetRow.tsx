import type { ChangeEvent } from 'react';
import { ArrowUpRight, Folder, FolderOff } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { PriorityIcon } from '@/pages/tasks-dashboard-review/components/PriorityIcon';
import { PriorityMenu } from '@/pages/tasks-dashboard-review/components/PriorityMenu';
import { ProjectMenu } from '@/pages/tasks-dashboard-review/components/ProjectMenu';
import { StatusIcon } from '@/pages/tasks-dashboard-review/components/StatusIcon';
import { StatusMenu } from '@/pages/tasks-dashboard-review/components/StatusMenu';
import { TaskDeleteButton } from '@/pages/tasks-dashboard-review/components/TaskDeleteButton';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// A task's row in option D's sheet, every field of which you type or pick into in place,
// as in Airtable's grid and Notion's table, each change going to onChange as you make it:
// its name, with two lines of its description under it in the same cell, then its
// project, its status and its priority. Pointing at it shows an arrow that opens its page
// (onOpen), for a long description, and the trash (onDelete). Tab goes from field to
// field.
//
// Its look: cells with hairlines between them, as a sheet's; the name in 13px medium
// near-black, the description under it in 12px grey, near-black while you type in it; the
// field you're in white with the grey outline of keyboard focus, 2px inside its edge.
interface SheetRowProps {
  task: DemoTask;
  onChange: (changes: Partial<Omit<DemoTask, 'id'>>) => void;
  onOpen: () => void;
  onDelete: () => void;
}

export function SheetRow({ task, onChange, onOpen, onDelete }: SheetRowProps) {
  const key = TaskFields.key(task);
  const ProjectIcon = task.projectId === null ? FolderOff : Folder;

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    onChange({ name: event.target.value });
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onChange({ description: event.target.value });
  }

  function handleOpen() {
    onOpen();
  }

  return (
    <tr className="group/row align-top">
      <td className="border border-divider p-0">
        <input
          aria-label={`Name of ${key}`}
          value={task.name}
          onChange={handleNameChange}
          maxLength={MAX_NAME}
          autoComplete="off"
          placeholder="New task"
          className="block h-8 w-full appearance-none border-0 bg-transparent px-2.5 pt-1 text-control font-medium text-foreground outline-none focus:bg-card focus:outline-2 focus:-outline-offset-2 focus:outline-ring placeholder:text-passive"
        />
        <textarea
          aria-label={`Description of ${key}`}
          value={task.description}
          onChange={handleDescriptionChange}
          rows={2}
          placeholder="What Claude should do"
          className="mb-2 block h-8 w-full resize-none appearance-none border-0 bg-transparent px-2.5 text-small text-muted-foreground outline-none [scrollbar-width:none] focus:bg-card focus:text-foreground focus:outline-2 focus:-outline-offset-2 focus:outline-ring placeholder:text-passive"
        />
      </td>
      <td className="border border-divider px-1 pt-3.5">
        <ProjectMenu label={`Project of ${key}`} projectId={task.projectId} look="cell" onChange={(projectId) => onChange({ projectId })}>
          <ProjectIcon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="truncate">{SampleTasks.projectName(task.projectId)}</span>
        </ProjectMenu>
      </td>
      <td className="border border-divider px-1 pt-3.5">
        <StatusMenu label={`Status of ${key}`} status={task.status} look="cell" onChange={(status) => onChange({ status })}>
          <StatusIcon status={task.status} />
          <span className="truncate">{TaskFields.statusLabel(task.status)}</span>
        </StatusMenu>
      </td>
      <td className="border border-divider px-1 pt-3.5">
        <PriorityMenu label={`Priority of ${key}`} priority={task.priority} look="cell" onChange={(priority) => onChange({ priority })}>
          <PriorityIcon priority={task.priority} />
          <span className="truncate">{TaskFields.priorityLabel(task.priority)}</span>
        </PriorityMenu>
      </td>
      <td className="border border-divider px-1 pt-3.5">
        <span className="flex opacity-0 group-hover/row:opacity-100 group-has-[:focus-visible]/row:opacity-100">
          <IconButton label={`Open ${key}`} tooltip="Open its page" onClick={handleOpen}>
            <ArrowUpRight size={14} aria-hidden="true" />
          </IconButton>
          <TaskDeleteButton onDelete={onDelete} />
        </span>
      </td>
    </tr>
  );
}
