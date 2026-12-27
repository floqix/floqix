import type { TaskColumn } from '../taskColumn.ts';

// How the Tasks page's table is sorted: by a column, one way or the other.
export interface TaskSort {
  column: TaskColumn;
  ascending: boolean;
}
