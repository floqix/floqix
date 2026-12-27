import type { TaskGroupRows } from './TaskGroupRows.ts';

// A group of the Tasks page's rows while they're grouped by their project: the tasks for the
// project with the ID projectId, or null for those in No project, under a heading that names
// it (see TaskGroup).
export interface ProjectTaskGroup extends TaskGroupRows {
  by: 'project';
  projectId: number | null;
}
