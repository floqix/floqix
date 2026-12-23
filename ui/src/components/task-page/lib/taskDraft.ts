import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Task } from '@/lib/bridge';

// The parts of a task you type on its page.
type TypedParts = Pick<Task, 'name' | 'description'>;

// A task's name and description as you type them on its page, which the page draws, and
// which are handed on to be kept (onSave) once you stop typing for a moment, as you
// leave the field, and as the page closes or reloads. Handing on each key would draw the
// whole window again at each one, every chat with it, as the sessions keep the tasks:
// with 25 sessions open, a key took 25 to 40ms.
//
// Each task's page has one, made by useTaskDraft from the task as it opens, with the
// onSave it opens with, as the page is made afresh for each task (see CentrePanel).
export class TaskDraft {
  // How long typing stops before what's typed is handed on, in ms.
  private static readonly SAVE_AFTER_MS = 400;

  private typed: TypedParts;
  // What's been typed since it was last handed on.
  private unsaved: Partial<TypedParts> = {};
  private timer: number | undefined;
  private readonly onSave: (changes: Partial<TypedParts>) => void;
  private readonly listeners = new Set<() => void>();

  private constructor(task: Task, onSave: (changes: Partial<TypedParts>) => void) {
    this.typed = { name: task.name, description: task.description };
    this.onSave = onSave;
  }

  // The draft of the page that calls it, made once for it from the task (task), which
  // draws the page again as you type, and hands what's left on as the page closes or the
  // window reloads.
  static useTaskDraft(task: Task, onSave: (changes: Partial<TypedParts>) => void) {
    const [draft] = useState(() => new TaskDraft(task, onSave));
    useSyncExternalStore(draft.subscribe, draft.getTyped);

    useEffect(() => {
      window.addEventListener('pagehide', draft.save);
      return () => {
        window.removeEventListener('pagehide', draft.save);
        draft.save();
      };
    }, [draft]);

    return draft;
  }

  name() {
    return this.typed.name;
  }

  description() {
    return this.typed.description;
  }

  // What you typed into the name or the description, handed on once you stop typing for
  // a moment.
  type(changes: Partial<TypedParts>) {
    this.typed = { ...this.typed, ...changes };
    this.unsaved = { ...this.unsaved, ...changes };
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(this.save, TaskDraft.SAVE_AFTER_MS);
    for (const listener of this.listeners) listener();
  }

  // Hands on at once what's been typed since it was last handed on, if anything.
  readonly save = () => {
    window.clearTimeout(this.timer);
    this.timer = undefined;
    if (this.unsaved.name === undefined && this.unsaved.description === undefined) return;
    const changes = this.unsaved;
    this.unsaved = {};
    this.onSave(changes);
  };

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getTyped = () => this.typed;
}
