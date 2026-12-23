import { useState, useSyncExternalStore } from 'react';
import { IdSource } from '@/lib/idSource';
import type { DemoTask } from './interfaces/DemoTask';
import { SampleTasks } from './sampleTasks';

// What the panel beside a demo's sidebar shows: a session's chat, the Tasks page, or a
// task's own page.
type DemoPage = 'chat' | 'tasks' | 'task';

// What a demo shows at one moment: its tasks, in the order they're ranked, what the panel
// shows (page), the task whose page is open (openTaskId), and the session whose chat
// shows (sessionId). Each change makes a new one, so React tells one from the next.
type DemoNow = { tasks: DemoTask[]; page: DemoPage; openTaskId: number | null; sessionId: number };

// The tasks of one demo, and where you are in it: a click on the sidebar's Tasks line
// opens the Tasks page in the chat's place, a click on a task there opens its page in its
// place, and a click on a session goes back to its chat. New task opens a new task's page,
// with no name yet, which goes when you leave it with neither a name nor a description,
// as in the app; a task typed into a row on the Tasks page is added where you are. Nothing
// is saved: Start over puts the demo back as it began.
//
// Each demo has one, made by useDemoTasks, which draws the demo again as it changes.
export class DemoTasks {
  private now: DemoNow = DemoTasks.firstState();
  // Where new tasks' numbers come from, after the samples'.
  private readonly ids = new IdSource(11);
  private readonly listeners = new Set<() => void>();

  // The tasks of the demo that calls it, made once for it, which draws the demo again
  // each time they change.
  static useDemoTasks() {
    const [demo] = useState(() => new DemoTasks());
    useSyncExternalStore(demo.subscribe, demo.getNow);
    return demo;
  }

  tasks() {
    return this.now.tasks;
  }

  page() {
    return this.now.page;
  }

  // The session whose chat shows while the panel shows a chat.
  sessionId() {
    return this.now.sessionId;
  }

  // The task whose page is open, or undefined.
  openTask() {
    const id = this.now.page === 'task' ? this.now.openTaskId : null;
    return this.now.tasks.find((task) => task.id === id);
  }

  readonly openTasksPage = () => {
    this.change({ page: 'tasks', openTaskId: null });
  };

  readonly openChat = (sessionId: number) => {
    this.change({ page: 'chat', sessionId });
  };

  // The task you open from the Tasks page, whose page opens in its place.
  readonly selectTask = (id: number) => {
    this.change({ page: 'task', openTaskId: id });
  };

  // A new task with what's given, such as a status or a project, whose page opens with no
  // name yet.
  readonly newTask = (fields: Partial<Omit<DemoTask, 'id'>> = {}) => {
    const task = this.made(fields);
    this.change({ tasks: [...this.now.tasks, task], page: 'task', openTaskId: task.id });
  };

  // A task typed into the Tasks page, such as into a row that makes one, added where it
  // says (first, or else last), without leaving the page.
  readonly add = (fields: Partial<Omit<DemoTask, 'id'>>, first = false) => {
    const task = this.made(fields);
    this.change({ tasks: first ? [task, ...this.now.tasks] : [...this.now.tasks, task] });
  };

  readonly changeTask = (id: number, changes: Partial<Omit<DemoTask, 'id'>>) => {
    this.change({ tasks: this.now.tasks.map((task) => (task.id === id ? { ...task, ...changes } : task)) });
  };

  // Changes each of the tasks numbered ids alike, as a bulk edit does.
  readonly changeTasks = (ids: number[], changes: Partial<Omit<DemoTask, 'id'>>) => {
    this.change({ tasks: this.now.tasks.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task)) });
  };

  // The tasks numbered ids go; deleting the one whose page is open goes back to the
  // Tasks page.
  readonly deleteTasks = (ids: number[]) => {
    const tasks = this.now.tasks.filter((task) => !ids.includes(task.id));
    const open = this.now.page === 'task' && this.now.openTaskId !== null && ids.includes(this.now.openTaskId);
    this.change(open ? { tasks, page: 'tasks', openTaskId: null } : { tasks });
  };

  // Puts the tasks numbered ids in that order, in the places they had among the rest, as
  // dragging one in a section of the backlog does.
  readonly reorder = (ids: number[]) => {
    const order = [...ids];
    this.change({ tasks: this.now.tasks.map((task) => (ids.includes(task.id) ? (this.task(order.shift()) ?? task) : task)) });
  };

  readonly startOver = () => {
    this.now = DemoTasks.firstState();
    for (const listener of this.listeners) listener();
  };

  private task(id: number | undefined) {
    return this.now.tasks.find((task) => task.id === id);
  }

  // A new task: to do, with no priority, made today, and with what's given.
  private made(fields: Partial<Omit<DemoTask, 'id'>>): DemoTask {
    return {
      name: '',
      description: '',
      projectId: null,
      status: 'todo',
      priority: 'none',
      created: SampleTasks.TODAY,
      upNext: false,
      ...fields,
      id: this.ids.newId(),
    };
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getNow = () => this.now;

  // Makes changes, leaving out a task left blank on its page as you leave it (see above).
  private change(changes: Partial<DemoNow>) {
    const before = this.now;
    const now = { ...before, ...changes };
    const left = before.page === 'task' ? before.openTaskId : null;
    const open = now.page === 'task' ? now.openTaskId : null;
    if (left !== null && left !== open) now.tasks = DemoTasks.withoutBlank(now.tasks, left);
    this.now = now;
    for (const listener of this.listeners) listener();
  }

  // The tasks, without the one numbered id if it has neither a name nor a description.
  private static withoutBlank(tasks: DemoTask[], id: number) {
    return tasks.filter((task) => task.id !== id || task.name.trim() || task.description.trim());
  }

  private static firstState(): DemoNow {
    return { tasks: SampleTasks.TASKS, page: 'chat', openTaskId: null, sessionId: SampleTasks.FIRST_SESSION };
  }
}
