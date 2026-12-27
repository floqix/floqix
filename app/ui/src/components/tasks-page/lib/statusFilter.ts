import type { Task } from '../../../lib/bridge.ts';
import { TaskStatuses } from '../../../lib/task-status/taskStatuses.ts';

// Which statuses the Tasks page's table shows the tasks of, as you check them in its Show
// menu (see StatusFilterMenu), each by the text a task keeps it as. A filter never changes:
// checking a status makes another one.
// Its tests run it in Node, which finds our files by their paths, with .ts.
export class StatusFilter {
  static readonly ALL = new StatusFilter(TaskStatuses.ALL.map(({ text }) => text));

  // What the page opens with, as the user asked: every status but Done.
  static readonly DEFAULT = StatusFilter.ALL.without('done');

  private readonly statuses: string[];

  private constructor(statuses: string[]) {
    this.statuses = statuses;
  }

  has(status: string) {
    return this.statuses.includes(status);
  }

  // The filter that shows these statuses too.
  with(...statuses: string[]) {
    return new StatusFilter([...new Set([...this.statuses, ...statuses])]);
  }

  without(status: string) {
    return new StatusFilter(this.statuses.filter((each) => each !== status));
  }

  // The tasks at the statuses it shows, in the order they came.
  shown(tasks: Task[]) {
    return tasks.filter((task) => this.has(task.status));
  }

  // What it shows, in a few words, for the button that opens its menu: a status by its name
  // where it's the only one shown, or the only one hidden, and otherwise how many are shown.
  label() {
    const hidden = TaskStatuses.ALL.filter(({ text }) => !this.has(text));
    if (hidden.length === 0) return 'All';
    if (this.statuses.length === 0) return 'None';
    if (hidden.length === 1) return `All but ${hidden[0].label}`;
    if (this.statuses.length === 1) return TaskStatuses.of(this.statuses[0]).label;
    return `${this.statuses.length} statuses`;
  }
}
