import type { Task } from '../../../../lib/bridge.ts';

// What every group of the Tasks page's rows has (see TaskGroup): the key that tells it from
// the other groups, and its rows (tasks).
export interface TaskGroupRows {
  key: string;
  tasks: Task[];
}
