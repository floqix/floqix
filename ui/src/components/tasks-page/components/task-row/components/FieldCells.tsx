import { memo } from 'react';
import { Folder, FolderOff } from '@mynaui/icons-react';
import { PriorityIcon } from '@/components/tasks-page/components/PriorityIcon';
import { PriorityMenu } from '@/components/tasks-page/components/PriorityMenu';
import { ProjectMenu } from '@/components/tasks-page/components/ProjectMenu';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { StatusMenu } from '@/components/tasks-page/components/StatusMenu';
import type { Project, Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';

// The cells of a task's row (TaskRow) that hold its fields: its project (from projects), its
// status and its priority, each a cell you click to change it from a menu (onChange), as
// Jira edits a field in its cell, and the day it was created.
//
// Their look: 12px, each of the first three with its icon, and the day in grey. Where the
// table is narrower than 42rem, the day hides, its column narrowed to nothing (see
// ColumnLayout). The status and the priority each show their icon alone while their column
// is narrower than 72px, too narrow for a word beside it, and the project its name alone
// while its column is narrower than 80px, as the folder says nothing the name doesn't.
//
// Drawn again only when the task or the projects change: every row is drawn again at each
// step of a drag, and these menus are most of what a row takes to draw, so a long table
// would lag behind the pointer. onChange is the page's, which stays the same function.
interface FieldCellsProps {
  task: Task;
  projects: Project[];
  onChange: (ids: number[], changes: Partial<Omit<Task, 'id'>>) => void;
}

export const FieldCells = memo(function FieldCells({ task, projects, onChange }: FieldCellsProps) {
  const displayId = TaskFields.displayId(task);
  const projectName = TaskFields.projectName(task.projectId, projects);
  const ProjectIcon = projects.some((project) => project.id === task.projectId) ? Folder : FolderOff;
  const statusLabel = TaskFields.statusLabel(task.status);
  const priorityLabel = TaskFields.priorityLabel(task.priority);

  function handleProjectChange(projectId: number | null) {
    onChange([task.id], { projectId });
  }

  function handleStatusChange(status: Task['status']) {
    onChange([task.id], { status });
  }

  function handlePriorityChange(priority: Task['priority']) {
    onChange([task.id], { priority });
  }

  return (
    <>
      <td>
        <div className="@container">
          <ProjectMenu label={`Project of ${displayId}: ${projectName}`} projects={projects} projectId={task.projectId} onChange={handleProjectChange}>
            <ProjectIcon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground @max-[5rem]:hidden" />
            <span className="truncate">{projectName}</span>
          </ProjectMenu>
        </div>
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
    </>
  );
});
