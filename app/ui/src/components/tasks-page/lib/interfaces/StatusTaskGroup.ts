import type { Task } from '../../../../lib/bridge.ts';
import type { TaskGroupRows } from './TaskGroupRows.ts';

// A group of the Tasks page's rows while they're grouped by their status: the tasks with
// that status, under a heading that says it (see TaskGroup).
export interface StatusTaskGroup extends TaskGroupRows {
  by: 'status';
  status: Task['status'];
}
