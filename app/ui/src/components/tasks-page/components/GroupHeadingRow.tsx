import { Folder, FolderOff } from '@mynaui/icons-react';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { TaskColumns } from '@/components/tasks-page/lib/taskColumns';
import type { TaskGroup } from '@/components/tasks-page/lib/taskRows';
import type { Project } from '@/lib/bridge';
import { TaskStatuses } from '@/lib/task-status/taskStatuses';
import { TaskFields } from '@/lib/taskFields';

// The heading over a group of the Tasks page's rows (group), across every column, as
// Jira's list heads a group: its status, with its icon, or its project (from projects),
// with its folder, or a folder struck through for No project; then how many tasks are in
// it.
//
// Its look: a row of 12px medium grey, 16px under the rows before it, with its count in
// light grey: the icon centred under the checkboxes, and the words where the rows' IDs
// start, or their names where the IDs are hidden (see TaskColumns).
interface GroupHeadingRowProps {
  group: Exclude<TaskGroup, { by: 'none' }>;
  projects: Project[];
}

export function GroupHeadingRow({ group, projects }: GroupHeadingRowProps) {
  const ProjectIcon = group.by === 'project' && group.projectId !== undefined ? Folder : FolderOff;

  return (
    <tr className="text-small font-medium text-muted-foreground">
      <td className="pt-4 pb-1">
        <span className="flex justify-center">
          {group.by === 'status' ? <StatusIcon status={TaskStatuses.of(group.status)} /> : <ProjectIcon size={14} aria-hidden="true" className="shrink-0" />}
        </span>
      </td>
      <td colSpan={TaskColumns.SPAN - 1} className="pt-4 pb-1 pl-1.5">
        <span className="flex items-center gap-2">
          <span className="truncate">{group.by === 'status' ? TaskStatuses.of(group.status).label : TaskFields.projectName(projects, group.projectId)}</span>
          <span className="text-passive tabular-nums">{group.tasks.length}</span>
        </span>
      </td>
    </tr>
  );
}
