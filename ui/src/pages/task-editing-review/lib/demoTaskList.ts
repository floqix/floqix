import { useState, useSyncExternalStore } from 'react';
import { IdSource } from '@/lib/idSource';
import type { DemoTask } from './interfaces/DemoTask';
import { SampleTasks } from './sampleTasks';

// The tasks of one demo, which you add to, change and delete from, starting from the
// sample tasks (SampleTasks). Nothing is saved: Start over puts them back as they began.
// Each change makes a new list, so React tells one from the next.
//
// Each demo has one, made by useDemoTaskList, which draws the demo again as it changes.
export class DemoTaskList {
  private list: DemoTask[] = SampleTasks.TASKS;
  // Where new tasks' numbers come from, after the samples'.
  private readonly ids = new IdSource(100);
  private readonly listeners = new Set<() => void>();

  // The task list of the demo that calls it, made once for it, which draws the demo again
  // each time the list changes.
  static useDemoTaskList() {
    const [list] = useState(() => new DemoTaskList());
    useSyncExternalStore(list.subscribe, list.getList);
    return list;
  }

  tasks() {
    return this.list;
  }

  // The task numbered id, if there is one.
  task(id: number | null) {
    return this.list.find((task) => task.id === id);
  }

  // Adds a task at the end of the list, and gives back its number.
  add(fields: Omit<DemoTask, 'id'>) {
    const task = { ...fields, id: this.ids.newId() };
    this.set([...this.list, task]);
    return task.id;
  }

  // Changes the task numbered id: its name, description or project, as given.
  change(id: number, changes: Partial<Omit<DemoTask, 'id'>>) {
    this.set(this.list.map((task) => (task.id === id ? { ...task, ...changes } : task)));
  }

  delete(id: number) {
    this.set(this.list.filter((task) => task.id !== id));
  }

  // Deletes the task numbered id if it has neither a name nor a description, as a new
  // task left as it was made.
  deleteIfBlank(id: number | null) {
    const task = this.task(id);
    if (task && !task.name.trim() && !task.description.trim()) this.delete(task.id);
  }

  // Puts the sample tasks back as they began.
  startOver() {
    this.set(SampleTasks.TASKS);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getList = () => this.list;

  private set(list: DemoTask[]) {
    this.list = list;
    for (const listener of this.listeners) listener();
  }
}
