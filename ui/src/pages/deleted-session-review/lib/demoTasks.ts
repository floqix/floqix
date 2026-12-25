import { useState } from 'react';
import type { Project, Tab, Task } from '@/lib/bridge';
import { TaskRows, type TaskSort } from '@/components/tasks-page/lib/taskRows';

// What one of the review's demos holds: its tasks, the sessions that work on them, and the
// IDs of the tasks whose session was deleted.
type DemoState = { tasks: Task[]; sessions: Tab[]; deletedFrom: number[] };

// The tasks in one of the review's demos, the same in each to start with: some with a
// session, some whose session was deleted at each status that matters, and one that never
// had a session. Deleting a session leaves its task's status as it was, as the user asked.
export class DemoTasks {
  static readonly PROJECTS: Project[] = [
    { id: 1, name: 'Shop', path: '/work/shop', open: true },
    { id: 2, name: 'Website', path: '/work/website', open: true },
  ];

  private static readonly HOUR = 3_600_000;

  private static readonly START: DemoState = {
    tasks: [
      DemoTasks.task(24, 'Fix the sign-in redirect', 2, 'doing', 'high'),
      DemoTasks.task(23, 'Move pricing to the new grid', 2, 'doing', 'medium'),
      DemoTasks.task(22, 'Say why a card was declined', 1, 'review', 'high'),
      DemoTasks.task(21, 'Round the totals to cents', 1, 'input', 'medium'),
      DemoTasks.task(20, 'Test checkout on slow networks', 1, 'todo', 'low'),
      DemoTasks.task(19, 'Upgrade the payment library', 1, 'done', 'medium'),
      DemoTasks.task(18, 'Add a sitemap', 2, 'done', 'low'),
      DemoTasks.task(17, 'Write the returns policy', null, 'none', 'none'),
    ],
    sessions: [
      { ...DemoTasks.session(24), working: true },
      { ...DemoTasks.session(21), asking: true },
      DemoTasks.session(18),
    ],
    deletedFrom: [23, 22, 20, 19],
  };

  private readonly state: DemoState;
  private readonly set: (state: DemoState) => void;

  private constructor(state: DemoState, set: (state: DemoState) => void) {
    this.state = state;
    this.set = set;
  }

  // The tasks of the demo that calls it, which draws again as they change.
  static useDemoTasks() {
    const [state, setState] = useState(DemoTasks.START);
    return new DemoTasks(state, setState);
  }

  readonly sessionOf = (task: Task) => this.state.sessions.find((session) => session.taskId === task.id);

  // Whether the session that worked on a task was deleted, and none has taken its place.
  isSessionDeleted(task: Task) {
    return this.state.deletedFrom.includes(task.id);
  }

  // The tasks as sort has them, or in their own order for null. Under Session, those whose
  // session was deleted come between those with one and those that never had one.
  sorted(sort: TaskSort | null) {
    const { tasks } = this.state;
    if (!sort) return tasks;
    const sign = sort.ascending ? 1 : -1;
    const deletedFirst = tasks.toSorted((a, b) => sign * (Number(this.isSessionDeleted(b)) - Number(this.isSessionDeleted(a))));
    return TaskRows.sorted(deletedFirst, sort, DemoTasks.PROJECTS, this.sessionOf);
  }

  // The first task that still has a session, for the demo's button to delete it.
  nextWithSession() {
    return this.state.tasks.find((task) => this.sessionOf(task));
  }

  deleteSession(id: number) {
    const { tasks, sessions, deletedFrom } = this.state;
    this.set({ tasks, sessions: sessions.filter((session) => session.taskId !== id), deletedFrom: [...deletedFrom, id] });
  }

  // Changes the tasks with the IDs ids. One set to To do is picked up at once, in the
  // session it has or in a new one, which takes the deleted one's place.
  change(ids: number[], changes: Partial<Omit<Task, 'id'>>) {
    const { tasks, sessions, deletedFrom } = this.state;
    const changed = tasks.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task));
    if (changes.status !== 'todo') {
      this.set({ tasks: changed, sessions, deletedFrom });
      return;
    }
    this.set({
      tasks: changed.map((task) => (ids.includes(task.id) ? { ...task, status: 'doing' } : task)),
      sessions: [
        ...sessions.filter((session) => !ids.includes(session.taskId ?? 0)),
        ...ids.map((id) => ({ ...DemoTasks.session(id), working: true, lastMessageAt: Date.now() })),
      ],
      deletedFrom: deletedFrom.filter((id) => !ids.includes(id)),
    });
  }

  deleteTasks(ids: number[]) {
    const { tasks, sessions, deletedFrom } = this.state;
    this.set({ tasks: tasks.filter((task) => !ids.includes(task.id)), sessions, deletedFrom });
  }

  reset() {
    this.set(DemoTasks.START);
  }

  private static task(id: number, name: string, projectId: number | null, status: Task['status'], priority: Task['priority']): Task {
    return { id, name, description: '', projectId, status, priority, createdAt: Date.now() - (30 - id) * 9 * DemoTasks.HOUR };
  }

  private static session(taskId: number): Tab {
    return { id: 100 + taskId, title: `Session on T-${taskId}`, projectId: null, taskId, lastMessageAt: Date.now() - 2 * DemoTasks.HOUR };
  }
}
