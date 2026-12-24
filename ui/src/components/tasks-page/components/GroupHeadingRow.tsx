import { Folder, FolderOff } from '@mynaui/icons-react';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { TaskFields } from '@/components/tasks-page/lib/taskFields';
import type { TaskGroup } from '@/components/tasks-page/lib/taskRows';
import type { Project } from '@/lib/bridge';

// The heading over a group of the Tasks page's rows (group), across every column
// (columns), as Jira's list heads a group: its status, with its icon, or its project
// (from projects), with its folder, or a folder struck through for No project; then how
// many tasks are in it.
//
// Its look: a row of 12px medium grey, 16px under the rows before it, with its count in
// light grey.
interface GroupHeadingRowProps {
  group: Exclude<TaskGroup, { by: 'none' }>;
  projects: Project[];
  columns: number;
}

export function GroupHeadingRow({ group, projects, columns }: GroupHeadingRowProps) {
  const ProjectIcon = group.by === 'project' && group.projectId !== null ? Folder : FolderOff;

  return (
    <tr>
      <td colSpan={columns} className="pt-4 pb-1">
        <span className="flex items-center gap-2 px-1.5 text-small font-medium text-muted-foreground">
          {group.by === 'status' ? <StatusIcon status={group.status} /> : <ProjectIcon size={14} aria-hidden="true" className="shrink-0" />}
          <span className="truncate">{group.by === 'status' ? TaskFields.statusLabel(group.status) : TaskFields.projectName(group.projectId, projects)}</span>
          <span className="text-passive tabular-nums">{group.tasks.length}</span>
        </span>
      </td>
    </tr>
  );
}
