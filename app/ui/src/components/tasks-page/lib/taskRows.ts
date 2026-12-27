import type { Project, Tab, Task, WrittenTask } from '../../../lib/bridge.ts';
import { SessionStates, type SessionState } from '../../../lib/sessionStates.ts';
import type { AllTasksGroup } from './interfaces/AllTasksGroup.ts';
import type { ProjectTaskGroup } from './interfaces/ProjectTaskGroup.ts';
import type { StatusTaskGroup } from './interfaces/StatusTaskGroup.ts';
import { TaskPriorities } from '../../../lib/task-priority/taskPriorities.ts';
import { TaskStatuses } from '../../../lib/task-status/taskStatuses.ts';
import { TaskFields } from '../../../lib/taskFields.ts';

// A column the Tasks page's table sorts by.
export type SortColumn = 'id' | 'name' | 'project' | 'status' | 'priority' | 'session';

// How the table is sorted: by a column, one way or the other.
export type TaskSort = { column: SortColumn; ascending: boolean };

// What the table's rows are grouped by: nothing, their status or their project.
export type Grouping = 'none' | 'status' | 'project';

// The rows (tasks) under one of the table's headings: a status, or a project (projectId,
// left out for No project); or all of them, under none. key tells it from the other groups.
export type TaskGroup = AllTasksGroup | HeadedTaskGroup;

// A group under a heading of its own: a status's or a project's.
export type HeadedTaskGroup = StatusTaskGroup | ProjectTaskGroup;

// What finds the session that works on a task, if one does (see Sessions.sessionOf).
type SessionOf = (task: Task) => Tab | undefined;

// Which tasks the Tasks page's table shows, in what order and under which headings: those
// its search finds, sorted as you clicked a column header, and grouped as Group by says.
// Its tests run it in Node, which finds our files by their paths, with .ts.
export class TaskRows {
  // The states of a session as the Session column sorts them: what waits on you, then what
  // Claude works on, then what waits its turn, then what has nothing new.
  private static readonly SESSION_STATES: SessionState[] = ['asking', 'failed', 'unread', 'working', 'waiting', 'read'];

  // The tasks whose name or description has the words typed into the search (query), in
  // any case; all of them while it's empty.
  static found<T extends WrittenTask>(tasks: T[], query: string) {
    const words = query.trim().toLowerCase();
    if (!words) return tasks;
    return tasks.filter((task) => `${task.name} ${task.description}`.toLowerCase().includes(words));
  }

  // The tasks sorted as sort says: for the Project column by the projects' names
  // (projects), with the tasks in no project after them; for Priority from the most urgent
  // down; and for Session by the state of the session that works on each (sessionOf), with
  // the tasks whose session was deleted after them, and then those that never had one; the other way round when it's not ascending. Tasks
  // alike there keep their order.
  static sorted(tasks: Task[], sort: TaskSort, projects: Project[], sessionOf: SessionOf) {
    const sign = sort.ascending ? 1 : -1;
    return [...tasks].sort((a, b) => sign * TaskRows.compare(a, b, sort.column, projects, sessionOf));
  }

  // The tasks in groups, as grouping says: a group for each status, or for each project
  // (projects) and then No project, leaving out the groups with none in them; or all of
  // them in one group.
  static grouped(tasks: Task[], grouping: Grouping, projects: Project[]): TaskGroup[] {
    if (grouping === 'status') {
      return TaskStatuses.ALL.map(
        ({ text }): TaskGroup => ({ key: text, by: 'status', status: text, tasks: tasks.filter((task) => task.status === text) }),
      ).filter((group) => group.tasks.length > 0);
    }
    if (grouping === 'project') {
      const inProjects = projects.map(
        ({ id }): TaskGroup => ({ key: String(id), by: 'project', projectId: id, tasks: tasks.filter((task) => TaskRows.projectIdOf(task, projects) === id) }),
      );
      const inNone: TaskGroup = { key: 'none', by: 'project', tasks: tasks.filter((task) => TaskRows.projectIdOf(task, projects) === undefined) };
      return [...inProjects, inNone].filter((group) => group.tasks.length > 0);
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

  private static compare(a: Task, b: Task, column: SortColumn, projects: Project[], sessionOf: SessionOf) {
    switch (column) {
      case 'id':
        return a.id - b.id;
      case 'name':
        return a.name.localeCompare(b.name);
      case 'project': {
        const first = TaskRows.projectIdOf(a, projects);
        const second = TaskRows.projectIdOf(b, projects);
        if (first === undefined || second === undefined) return Number(first === undefined) - Number(second === undefined);
        return TaskFields.projectName(projects, first).localeCompare(TaskFields.projectName(projects, second));
      }
      case 'status':
        return TaskStatuses.ALL.indexOf(TaskStatuses.of(a.status)) - TaskStatuses.ALL.indexOf(TaskStatuses.of(b.status));
      case 'priority':
        return TaskPriorities.ALL.indexOf(TaskPriorities.of(a.priority)) - TaskPriorities.ALL.indexOf(TaskPriorities.of(b.priority));
      case 'session':
        return TaskRows.sessionPlace(a, sessionOf) - TaskRows.sessionPlace(b, sessionOf);
    }
  }

  // Where a task comes when the table is sorted by session: where its session's state does
  // in SESSION_STATES, or after them all while no session works on it, one whose session was
  // deleted before one that never had any.
  private static sessionPlace(task: Task, sessionOf: SessionOf) {
    const session = sessionOf(task);
    if (session) return TaskRows.SESSION_STATES.indexOf(SessionStates.of(session));
    return TaskRows.SESSION_STATES.length + (task.sessionDeleted ? 0 : 1);
  }

  // The ID of the project a task is for, among projects, or undefined for none.
  private static projectIdOf(task: Task, projects: Project[]) {
    return projects.some((project) => project.id === task.projectId) ? task.projectId : undefined;
  }
}
