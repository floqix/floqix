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
// A task that's been created keeps a name (keepsName): one you empty isn't handed on, and
// as you leave the field, the name you found there comes back, as a session's does when
// you rename it to nothing (see RenameField). A task you're still writing may have none.
//
// Each task's page has one, made by useTaskText from the task as it opens, with the
// onSave it opens with, as the page is made afresh for each task (see CentrePanel).
export class TaskText {
  // How long typing stops before what's typed is handed on, in ms.
  private static readonly SAVE_AFTER_MS = 400;

  private typed: TypedParts;
  // What's been typed since it was last handed on.
  private unsaved: Partial<TypedParts> = {};
  private timer: number | undefined;
  // The name as you last left the field, or as the page opened.
  private leftName: string;
  private readonly keepsName: boolean;
  private readonly onSave: (changes: Partial<TypedParts>) => void;
  private readonly listeners = new Set<() => void>();

  private constructor(task: TypedParts, onSave: (changes: Partial<TypedParts>) => void, keepsName: boolean) {
    this.typed = { name: task.name, description: task.description };
    this.leftName = task.name;
    this.onSave = onSave;
    this.keepsName = keepsName;
  }

  // The text of the page that calls it, made once for it from the task (task), which
  // draws the page again as you type, and hands what's left on as the page closes or the
  // window reloads.
  static useTaskText(task: TypedParts, onSave: (changes: Partial<TypedParts>) => void, { keepsName = false } = {}) {
    const [text] = useState(() => new TaskText(task, onSave, keepsName));
    useSyncExternalStore(text.subscribe, text.getTyped);

    useEffect(() => {
      window.addEventListener('pagehide', text.leave);
      return () => {
        window.removeEventListener('pagehide', text.leave);
        text.leave();
      };
    }, [text]);

    return text;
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
    this.timer = window.setTimeout(this.save, TaskText.SAVE_AFTER_MS);
    for (const listener of this.listeners) listener();
  }

  // Hands on at once what's been typed since it was last handed on, if anything.
  readonly save = () => {
    window.clearTimeout(this.timer);
    this.timer = undefined;
    const changes = this.unsaved;
    this.unsaved = {};
    if (this.keepsName && !changes.name?.trim()) delete changes.name;
    if (changes.name === undefined && changes.description === undefined) return;
    this.onSave(changes);
  };

  // What leaving a field does: hands on at once what was typed, with the name back if the
  // task keeps one and you've emptied it.
  readonly leave = () => {
    if (this.keepsName && !this.typed.name.trim()) this.type({ name: this.leftName });
    this.leftName = this.typed.name;
    this.save();
  };

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getTyped = () => this.typed;
}
