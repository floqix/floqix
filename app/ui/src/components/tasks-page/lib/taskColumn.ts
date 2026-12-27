import type { Project, Task } from '../../../lib/bridge.ts';
import type { TaskColumnWidths } from './interfaces/TaskColumnWidths.ts';
import type { SessionOf } from './taskRows.ts';

// A column of the Tasks page's table that shows a task's field or its session, and sorts
// the rows by it (see TaskColumns, which lists them in order): its key, which tells it
// from the others where the widths you've chosen are kept (see ColumnWidths), and the
// name in its column header (label).
export abstract class TaskColumn {
  abstract readonly key: keyof TaskColumnWidths;
  abstract readonly label: string;

  // Where task a comes against task b in a table sorted by this column, from the top: less
  // than 0 before it, more after it, and 0 where the two are alike, which keep their order.
  // projects are the sidebar's, and sessionOf finds the session that works on a task.
  abstract compare(a: Task, b: Task, projects: Project[], sessionOf: SessionOf): number;
}
