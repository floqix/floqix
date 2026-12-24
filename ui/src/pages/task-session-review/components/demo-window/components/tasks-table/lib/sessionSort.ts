import { TaskRows, type SortColumn } from '@/components/tasks-page/lib/taskRows';
import type { Project, Task } from '@/lib/bridge';
import type { DemoTasks } from '@/pages/task-session-review/lib/demoTasks';
import { SessionState } from '@/pages/task-session-review/lib/sessionState';

// A column a demo's table sorts by: one of the app's, or the option's own.
export type DemoSortColumn = SortColumn | 'session';

// How a demo's table is sorted: by a column, one way or the other.
export type DemoSort = { column: DemoSortColumn; ascending: boolean };

// Sorts a demo's table as the app does, and by the option's column too: what waits on you
// first, then what's at work, then what you've read, and last the tasks that no session
// has picked up.
export class SessionSort {
  // The tasks sorted as sort says, for a table of demo's tasks in these projects.
  static sorted(tasks: Task[], { column, ascending }: DemoSort, projects: Project[], demo: DemoTasks) {
    if (column !== 'session') return TaskRows.sorted(tasks, { column, ascending }, projects);
    const sign = ascending ? 1 : -1;
    return [...tasks].sort((a, b) => sign * SessionState.compare(demo.sessionOn(a), demo.sessionOn(b)));
  }

  // How to sort once column's header is clicked: by it, or the other way when it's sorted
  // by it already.
  static clicked(column: DemoSortColumn, sort: DemoSort | null): DemoSort {
    return { column, ascending: sort?.column === column ? !sort.ascending : true };
  }
}
