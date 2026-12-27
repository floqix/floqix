import type { Project, Tab, Task } from '../../../lib/bridge.ts';
import type { TaskSearchText } from './interfaces/TaskSearchText.ts';
import type { TaskSort } from './interfaces/TaskSort.ts';
import type { TaskGroup } from './taskGroup.ts';

// What finds the session that works on a task (see Sessions.sessionOf): its tab, or none,
// as find gives.
export type SessionOf = (task: Task) => ReturnType<Tab[]['find']>;

// Which tasks the Tasks page's table shows, and in what order: those its search finds,
// sorted as you clicked a column header (see TaskColumn). Group by puts them under their
// headings (see TaskGrouping). Its tests run it in Node, which finds our files by their
// paths, with .ts.
export class TaskRows {
  // The tasks whose name or description has the words typed into the search (query), in
  // any case; all of them while it's empty.
  static found<T extends TaskSearchText>(tasks: T[], query: string) {
    const words = query.trim().toLowerCase();
    if (!words) return tasks;
    return tasks.filter((task) => `${task.name} ${task.description}`.toLowerCase().includes(words));
  }

  // The tasks sorted as sort says, by its column (see TaskColumn.compare), with projects
  // the sidebar's and sessionOf what finds the session that works on a task; the other way
  // round when it's not ascending. Tasks alike there keep their order.
  static sorted(tasks: Task[], sort: TaskSort, projects: Project[], sessionOf: SessionOf) {
    const sign = sort.ascending ? 1 : -1;
    return [...tasks].sort((a, b) => sign * sort.column.compare(a, b, projects, sessionOf));
  }

  // The IDs of the tasks from the row of the task fromId to the row of toId, both included,
  // whichever comes first, in the order the table shows them in its groups. Only toId when
  // the table doesn't show fromId, or there's none (left out).
  static range(groups: TaskGroup[], toId: number, fromId?: number) {
    const ids = groups.flatMap((group) => group.tasks.map((task) => task.id));
    const from = ids.findIndex((id) => id === fromId);
    const to = ids.indexOf(toId);
    if (from === -1) return [toId];
    return ids.slice(Math.min(from, to), Math.max(from, to) + 1);
  }

  // The ID of the project a task is for, among projects, or undefined for none.
  static projectIdOf(task: Task, projects: Project[]) {
    return projects.some((project) => project.id === task.projectId) ? task.projectId : undefined;
  }
}
