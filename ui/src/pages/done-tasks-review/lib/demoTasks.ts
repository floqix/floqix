import { useState, useSyncExternalStore } from 'react';
import type { Project, Tab, Task } from '@/lib/bridge';
import { TaskOrder } from '@/components/sidebar/services/sessions/taskOrder';

// The tasks of one demo, which its table changes as the app's would, and when each one
// that's done was marked as done, which the app doesn't keep today.
export class DemoTasks {
  static readonly HOUR = 60 * 60 * 1000;
  static readonly DAY = 24 * DemoTasks.HOUR;

  static readonly PROJECTS: Project[] = [
    { id: 1, name: 'Website', path: '/website', open: true },
    { id: 2, name: 'Mobile app', path: '/mobile-app', open: true },
  ];

  // The sessions that picked up some of the tasks.
  private static readonly SESSIONS: Tab[] = [
    { id: 101, title: 'Fix the login redirect', projectId: 1, taskId: 1, lastMessageAt: Date.now() - DemoTasks.HOUR },
    { id: 104, title: 'Add dark mode to settings', projectId: 2, taskId: 4, working: true, lastMessageAt: Date.now() - DemoTasks.HOUR / 6 },
    { id: 106, title: 'Speed up the search page', projectId: 1, taskId: 6, unseen: true, lastMessageAt: Date.now() - DemoTasks.HOUR / 2 },
  ];

  private tasks: Task[] = [
    DemoTasks.task(1, 'Fix the login redirect', 1, 'done', 'high'),
    DemoTasks.task(2, 'Write the release notes', 1, 'none', 'medium'),
    DemoTasks.task(3, 'Upgrade to the new payment API', 2, 'done', 'urgent'),
    DemoTasks.task(4, 'Add dark mode to settings', 2, 'doing', 'medium'),
    DemoTasks.task(5, 'Remove the old onboarding', 2, 'done', 'low'),
    DemoTasks.task(6, 'Speed up the search page', 1, 'review', 'high'),
    DemoTasks.task(7, 'Rename the billing tables', null, 'done', 'none'),
    DemoTasks.task(8, 'Compress the home page images', 1, 'none', 'low'),
    DemoTasks.task(9, 'Fix the search page on phones', 1, 'done', 'medium'),
  ];

  private readonly doneTimes = new Map<number, number>([
    [1, Date.now() - 2 * DemoTasks.HOUR],
    [3, Date.now() - 3 * DemoTasks.DAY],
    [5, Date.now() - 9 * DemoTasks.DAY],
    [7, Date.now() - 20 * DemoTasks.DAY],
    [9, Date.now() - 5 * DemoTasks.DAY],
  ]);

  private readonly listeners = new Set<() => void>();

  // A demo's own tasks, which draw it again as they change.
  static useDemoTasks() {
    const [demo] = useState(() => new DemoTasks());
    useSyncExternalStore(demo.subscribe, demo.all);
    return demo;
  }

  static sessionOf(task: Task) {
    return DemoTasks.SESSIONS.find((session) => session.taskId === task.id);
  }

  readonly all = () => this.tasks;

  readonly change = (ids: number[], changes: Partial<Omit<Task, 'id'>>) => {
    for (const id of ids) this.keepDoneTime(id, changes.status);
    this.keep(this.tasks.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task)));
  };

  readonly move = (id: number, overId: number) => {
    this.keep(TaskOrder.withMoved(this.tasks, id, overId));
  };

  readonly delete = (ids: number[]) => {
    this.keep(this.tasks.filter((task) => !ids.includes(task.id)));
  };

  readonly create = (name: string) => {
    const id = Math.max(0, ...this.tasks.map((task) => task.id)) + 1;
    this.keep([...this.tasks, { ...DemoTasks.task(id, name, null, 'none', 'none'), createdAt: Date.now() }]);
  };

  done() {
    return this.tasks.filter((task) => task.status === 'done');
  }

  // The task that Claude would finish next, one it has worked on where there is one.
  nextToFinish() {
    const open = this.tasks.filter((task) => task.status !== 'done');
    return open.find((task) => task.status === 'review' || task.status === 'doing') ?? open[0];
  }

  // Whether a task was marked as done in the last ms.
  doneWithin(task: Task, ms: number) {
    return Date.now() - (this.doneTimes.get(task.id) ?? 0) < ms;
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private keep(tasks: Task[]) {
    this.tasks = tasks;
    for (const listener of this.listeners) listener();
  }

  private keepDoneTime(id: number, status: Task['status'] | undefined) {
    if (status === 'done') this.doneTimes.set(id, Date.now());
  }

  private static task(id: number, name: string, projectId: number | null, status: Task['status'], priority: Task['priority']): Task {
    return { id, name, description: '', projectId, status, priority, createdAt: Date.now() - 30 * DemoTasks.DAY };
  }
}
