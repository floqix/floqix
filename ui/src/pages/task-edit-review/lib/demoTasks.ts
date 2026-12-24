import { useState, useSyncExternalStore } from 'react';
import type { Task } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import { SampleTasks } from './sampleTasks';

// What a demo shows at one moment: its tasks, the one whose page is open (openTaskId), or
// null while the table shows, and which go at the demo this is (run), as Start over
// begins another. Each change makes a new one, so React tells one from the next.
type DemoNow = { tasks: Task[]; openTaskId: number | null; run: number };

// The tasks of one demo, and which of them is open on its page: opening one shows its page
// in the table's place, and going back shows the table again. New task opens a new task's
// page, with no name yet, which goes when you leave it with neither a name nor a
// description, as in the app. Nothing is saved: Start over puts the demo back as it began.
//
// Each demo has one, made by useDemoTasks, which draws the demo again as it changes.
export class DemoTasks {
  private readonly runs = new IdSource();
  private now: DemoNow = this.firstState();
  // Where new tasks' numbers come from, after the samples'.
  private readonly ids = new IdSource(SampleTasks.TASKS.length + 1);
  private readonly listeners = new Set<() => void>();

  // The tasks of the demo that calls it, made once for it.
  static useDemoTasks() {
    const [demo] = useState(() => new DemoTasks());
    useSyncExternalStore(demo.subscribe, demo.getNow);
    return demo;
  }

  tasks() {
    return this.now.tasks;
  }

  // The task whose page is open, or undefined while the table shows.
  openTask() {
    return this.now.tasks.find((task) => task.id === this.now.openTaskId);
  }

  // Which go at the demo this is, for React to draw its table afresh once it starts over.
  run() {
    return this.now.run;
  }

  readonly open = (id: number) => {
    this.change({ openTaskId: id });
  };

  readonly backToTable = () => {
    this.change({ openTaskId: null });
  };

  // A new task with no name yet, whose page opens.
  readonly newTask = () => {
    const task = this.made('');
    this.change({ tasks: [...this.now.tasks, task], openTaskId: task.id });
  };

  // A task typed into the table's last row, added without leaving the table.
  readonly addNamed = (name: string) => {
    this.change({ tasks: [...this.now.tasks, this.made(name)] });
  };

  // Changes each of the tasks numbered ids alike.
  readonly changeTasks = (ids: number[], changes: Partial<Omit<Task, 'id'>>) => {
    this.change({ tasks: this.now.tasks.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task)) });
  };

  readonly deleteTasks = (ids: number[]) => {
    this.change({ tasks: this.now.tasks.filter((task) => !ids.includes(task.id)) });
  };

  readonly startOver = () => {
    this.now = this.firstState();
    for (const listener of this.listeners) listener();
  };

  // A new task named name: to do, with no project or priority, made now.
  private made(name: string): Task {
    return { id: this.ids.newId(), name, description: '', projectId: null, status: 'todo', priority: 'none', createdAt: Date.now() };
  }

  private firstState(): DemoNow {
    return { tasks: SampleTasks.TASKS, openTaskId: null, run: this.runs.newId() };
  }

  // Makes changes, leaving out a task left blank on its page as you leave it (see above).
  private change(changes: Partial<DemoNow>) {
    const left = this.now.openTaskId;
    const now = { ...this.now, ...changes };
    if (left !== null && left !== now.openTaskId) {
      now.tasks = now.tasks.filter((task) => task.id !== left || task.name.trim() || task.description.trim());
    }
    this.now = now;
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getNow = () => this.now;
}
