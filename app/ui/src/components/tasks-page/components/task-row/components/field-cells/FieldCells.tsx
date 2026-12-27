import { memo } from 'react';
import { Folder, FolderOff } from '@mynaui/icons-react';
import { PriorityIcon } from '@/components/tasks-page/components/PriorityIcon';
import { PriorityMenu } from '@/components/tasks-page/components/PriorityMenu';
import { ProjectMenu } from '@/components/tasks-page/components/ProjectMenu';
import type { Project, Task } from '@/lib/bridge';
import type { TaskContents } from '@/lib/interfaces/TaskContents';
import { TaskPriorities } from '@/lib/task-priority/taskPriorities';
import { TaskFields } from '@/lib/taskFields';
import { StatusCell } from './components/StatusCell';

// The cells of a task's row (TaskRow) that hold its fields: its project (from projects), its
// status, or Start until it has one (StatusCell, which says with toDoNote what Claude does
// at To do), and its priority, each a cell you click to change it from a menu (onChange), as
// Jira edits a field in its cell.
//
// Their look: 12px, each with its icon. The status and the priority each show their icon
// alone while their column is narrower than 72px, too narrow for a word beside it, and the
// project its name alone while its column is narrower than 80px, as the folder says nothing
// the name doesn't. Where the table is narrower than 30rem, the priority hides, its column
// narrowed to nothing (see ColumnLayout).
//
// Drawn again only when the task, the note or the projects change: every row is drawn again
// at each step of a drag, and these menus are most of what a row takes to draw, so a long
// table would lag behind the pointer. onChange is the page's, which stays the same function.
interface FieldCellsProps {
  task: Task;
  toDoNote: string;
  projects: Project[];
  onChange: (ids: number[], changes: Partial<TaskContents>) => void;
}

export const FieldCells = memo(function FieldCells({ task, toDoNote, projects, onChange }: FieldCellsProps) {
  const displayId = TaskFields.displayId(task);
  const projectName = TaskFields.projectName(projects, task.projectId);
  const ProjectIcon = projects.some((project) => project.id === task.projectId) ? Folder : FolderOff;
  const priority = TaskPriorities.of(task.priority);

  function handleProjectChange(projectId?: number) {
    onChange([task.id], { projectId });
  }

  function handleStatusChange(status: string) {
    onChange([task.id], { status });
  }

  function handlePriorityChange(priority: string) {
    onChange([task.id], { priority });
  }

  return (
    <>
      <td>
        <div className="@container">
          <ProjectMenu label={`Project of ${displayId}: ${projectName}`} projects={projects} task={task} onChange={handleProjectChange}>
            <ProjectIcon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground @max-[5rem]:hidden" />
            <span className="truncate">{projectName}</span>
          </ProjectMenu>
        </div>
      </td>
      <td>
        <StatusCell task={task} toDoNote={toDoNote} onChange={handleStatusChange} />
      </td>
      <td className="@max-[30rem]:invisible">
        <div className="@container">
          <PriorityMenu label={`Priority of ${displayId}: ${priority.label}`} priority={task.priority} onChange={handlePriorityChange}>
            <PriorityIcon priority={priority} />
            <span className="truncate @max-[4.5rem]:hidden">{priority.label}</span>
          </PriorityMenu>
        </div>
      </td>
    </>
  );
});
