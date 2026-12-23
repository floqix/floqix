import { useState, useSyncExternalStore } from 'react';
import type { Task } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import { SampleTasks } from './sampleTasks';

// What the panel beside a demo's sidebar shows: a session's chat, the Tasks page, or a
// task's own page.
type DemoPage = 'chat' | 'tasks' | 'task';

// What a demo shows at one moment: its tasks, what the panel shows (page), the task open,
// on its page or beside the Tasks page's list (openTaskId), and the session whose chat
// shows (sessionId). Each change makes a new one, so React tells one from the next.
type DemoNow = { tasks: Task[]; page: DemoPage; openTaskId: number | null; sessionId: number };

// The tasks of one demo, and where you are in it, played out as the app does: a click on
// the Tasks heading opens the Tasks page in the chat's place, a click on a task opens its
// page there, and a click on a session goes back to its chat. A new task, from the
// sidebar's + or the Tasks page, opens with no name yet, and goes when you leave it with
// neither a name nor a description, as in the app. Nothing is saved: Start over puts the
// demo back as it began.
//
// In the option that opens a task beside the Tasks page's list (opensBeside), a task
// opens there instead, and the page shows the first task when none is open yet.
//
// Each demo has one, made by useDemoTasks, which draws the demo again as it changes.
export class DemoTasks {
  private readonly opensBeside: boolean;
  private now: DemoNow = DemoTasks.firstState();
  // Where new tasks' numbers come from, after the samples'.
  private readonly ids = new IdSource(100);
  private readonly listeners = new Set<() => void>();

  private constructor(opensBeside: boolean) {
    this.opensBeside = opensBeside;
  }

  // The tasks of the demo that calls it, made once for it, which draws the demo again
  // each time they change. With opensBeside, a task opens beside the Tasks page's list.
  static useDemoTasks(opensBeside = false) {
    const [demo] = useState(() => new DemoTasks(opensBeside));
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

  // The task open, on its page or beside the Tasks page's list, by its number, or null.
  openTaskId() {
    return this.now.page === 'chat' ? null : this.now.openTaskId;
  }

  // The task open, or undefined.
  openTask() {
    const id = this.openTaskId();
    return this.now.tasks.find((task) => task.id === id);
  }

  readonly openTasksPage = () => {
    this.change({ page: 'tasks', openTaskId: this.opensBeside ? (this.now.openTaskId ?? this.now.tasks[0]?.id ?? null) : null });
  };

  readonly openChat = (sessionId: number) => {
    this.change({ page: 'chat', sessionId });
  };

  // The task you open, from the sidebar or the Tasks page.
  readonly selectTask = (id: number) => {
    this.change({ page: this.opensBeside ? 'tasks' : 'task', openTaskId: id });
  };

  // A new task in the project numbered projectId, or in none, which opens with no name.
  readonly newTask = (projectId: number | null) => {
    const task: Task = { id: this.ids.newId(), name: '', description: '', projectId };
    this.change({ tasks: [...this.now.tasks, task], page: this.opensBeside ? 'tasks' : 'task', openTaskId: task.id });
  };

  readonly changeTask = (id: number, changes: Partial<Omit<Task, 'id'>>) => {
    this.change({ tasks: this.now.tasks.map((task) => (task.id === id ? { ...task, ...changes } : task)) });
  };

  // The task goes. Deleting the one whose page is open goes back to the chat, as in the
  // app; deleting the one open beside the Tasks page's list leaves the page with none open.
  readonly deleteTask = (id: number) => {
    const tasks = this.now.tasks.filter((task) => task.id !== id);
    if (this.openTaskId() !== id) this.change({ tasks });
    else if (this.now.page === 'task') this.change({ tasks, page: 'chat', openTaskId: null });
    else this.change({ tasks, openTaskId: null });
  };

  readonly startOver = () => {
    this.now = DemoTasks.firstState();
    for (const listener of this.listeners) listener();
  };

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getNow = () => this.now;

  // Makes changes, leaving out the task you've just left when it's blank (see above).
  private change(changes: Partial<DemoNow>) {
    const before = this.now;
    const now = { ...before, ...changes };
    const left = before.page === 'chat' ? null : before.openTaskId;
    const open = now.page === 'chat' ? null : now.openTaskId;
    if (left !== null && left !== open) now.tasks = DemoTasks.withoutBlank(now.tasks, left);
    this.now = now;
    for (const listener of this.listeners) listener();
  }

  // The tasks, without the one numbered id if it has neither a name nor a description.
  private static withoutBlank(tasks: Task[], id: number) {
    return tasks.filter((task) => task.id !== id || task.name.trim() || task.description.trim());
  }

  private static firstState(): DemoNow {
    return { tasks: SampleTasks.TASKS, page: 'chat', openTaskId: null, sessionId: SampleTasks.FIRST_SESSION };
  }
}
