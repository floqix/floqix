import type { TaskGroupRows } from './TaskGroupRows.ts';

// The one group of the Tasks page's rows while Group by is None: all of them, under no
// heading (see TaskGroup).
export interface AllTasksGroup extends TaskGroupRows {
  by: 'none';
}
