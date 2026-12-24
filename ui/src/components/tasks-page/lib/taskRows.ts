import type { Project, Task } from '../../../lib/bridge.ts';
import { TaskFields } from '../../../lib/taskFields.ts';

// A column the Tasks page's table sorts by.
export type SortColumn = 'id' | 'name' | 'project' | 'status' | 'priority' | 'created';

// How the table is sorted: by a column, one way or the other.
export type TaskSort = { column: SortColumn; ascending: boolean };

// What the table's rows are grouped by: nothing, their status or their project.
export type Grouping = 'none' | 'status' | 'project';

// The rows (tasks) under one of the table's headings: a status, or a project (projectId,
// null for No project); or all of them, under none. key tells it from the other groups.
export type TaskGroup = { key: string; tasks: Task[] } & (
  | { by: 'none' }
  | { by: 'status'; status: Task['status'] }
  | { by: 'project'; projectId: number | null }
);

// Which tasks the Tasks page's table shows, in what order and under which headings: those
// its search finds, sorted as you clicked a column header, and grouped as Group by says.
// Its tests run it in Node, which finds our files by their paths, with .ts.
export class TaskRows {
  // The tasks whose name or description has the words typed into the search (query), in
  // any case; all of them while it's empty.
  static found<T extends Pick<Task, 'name' | 'description'>>(tasks: T[], query: string) {
    const words = query.trim().toLowerCase();
    if (!words) return tasks;
    return tasks.filter((task) => `${task.name} ${task.description}`.toLowerCase().includes(words));
  }

  // The tasks sorted as sort says: for the Project column by the projects' names
  // (projects), with the tasks in no project after them, and for Priority from the most
  // urgent down, the other way round when it's not ascending. Tasks alike there keep
  // their order.
  static sorted(tasks: Task[], sort: TaskSort, projects: Project[]) {
    const sign = sort.ascending ? 1 : -1;
    return [...tasks].sort((a, b) => sign * TaskRows.compare(a, b, sort.column, projects));
  }

  // The tasks in groups, as grouping says: a group for each status, or for each project
  // (projects) and then No project, leaving out the groups with none in them; or all of
  // them in one group.
  static grouped(tasks: Task[], grouping: Grouping, projects: Project[]): TaskGroup[] {
    if (grouping === 'status') {
      return TaskFields.STATUSES.map(
        ({ value }): TaskGroup => ({ key: value, by: 'status', status: value, tasks: tasks.filter((task) => task.status === value) }),
      ).filter((group) => group.tasks.length > 0);
    }
    if (grouping === 'project') {
      return [...projects.map((project) => project.id), null]
        .map(
          (projectId): TaskGroup => ({
            key: String(projectId),
            by: 'project',
            projectId,
            tasks: tasks.filter((task) => TaskRows.projectIdOf(task, projects) === projectId),
          }),
        )
        .filter((group) => group.tasks.length > 0);
    }
    return [{ key: 'all', by: 'none', tasks }];
  }

  // The IDs of the tasks from the row of the task fromId to the row of toId, both included,
  // whichever comes first, in the order the table shows them in its groups. Only toId when
  // the table doesn't show fromId, or there's none (null).
  static range(groups: TaskGroup[], fromId: number | null, toId: number) {
    const ids = groups.flatMap((group) => group.tasks.map((task) => task.id));
    const from = ids.findIndex((id) => id === fromId);
    const to = ids.indexOf(toId);
    if (from === -1) return [toId];
    return ids.slice(Math.min(from, to), Math.max(from, to) + 1);
  }

  private static compare(a: Task, b: Task, column: SortColumn, projects: Project[]) {
    switch (column) {
      case 'id':
        return a.id - b.id;
      case 'name':
        return a.name.localeCompare(b.name);
      case 'project': {
        const first = TaskRows.projectIdOf(a, projects);
        const second = TaskRows.projectIdOf(b, projects);
        if (first === null || second === null) return Number(first === null) - Number(second === null);
        return TaskFields.projectName(first, projects).localeCompare(TaskFields.projectName(second, projects));
      }
      case 'status':
        return TaskRows.place(TaskFields.STATUSES, a.status) - TaskRows.place(TaskFields.STATUSES, b.status);
      case 'priority':
        return TaskRows.place(TaskFields.PRIORITIES, a.priority) - TaskRows.place(TaskFields.PRIORITIES, b.priority);
      case 'created':
        return a.createdAt - b.createdAt;
    }
  }

  // Where value comes in options, as its menu lists them.
  private static place<V>(options: { value: V }[], value: V) {
    return options.findIndex((each) => each.value === value);
  }

  // The ID of the project a task is for, among projects, or null for none.
  private static projectIdOf(task: Task, projects: Project[]) {
    return projects.some((project) => project.id === task.projectId) ? task.projectId : null;
  }
}
