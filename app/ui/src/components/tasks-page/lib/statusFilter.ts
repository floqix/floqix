import type { Task } from '../../../lib/bridge.ts';
import { TaskFields } from '../../../lib/taskFields.ts';

type Status = Task['status'];

// Which statuses the Tasks page's table shows the tasks of, as you check them in its Show
// menu (see StatusFilterMenu). A filter never changes: checking a status makes another one.
// Its tests run it in Node, which finds our files by their paths, with .ts.
export class StatusFilter {
  static readonly ALL = new StatusFilter(TaskFields.STATUSES.map(({ value }) => value));

  // What the page opens with, as the user asked: every status but Done.
  static readonly DEFAULT = StatusFilter.ALL.without('done');

  private readonly statuses: Status[];

  private constructor(statuses: Status[]) {
    this.statuses = statuses;
  }

  has(status: Status) {
    return this.statuses.includes(status);
  }

  // The filter that shows these statuses too.
  with(...statuses: Status[]) {
    return new StatusFilter([...new Set([...this.statuses, ...statuses])]);
  }

  without(status: Status) {
    return new StatusFilter(this.statuses.filter((each) => each !== status));
  }

  // The tasks at the statuses it shows, in the order they came.
  shown(tasks: Task[]) {
    return tasks.filter((task) => this.has(task.status));
  }

  // What it shows, in a few words, for the button that opens its menu: a status by its name
  // where it's the only one shown, or the only one hidden, and otherwise how many are shown.
  label() {
    const hidden = TaskFields.STATUSES.filter(({ value }) => !this.has(value));
    if (hidden.length === 0) return 'All';
    if (this.statuses.length === 0) return 'None';
    if (hidden.length === 1) return `All but ${hidden[0].label}`;
    if (this.statuses.length === 1) return TaskFields.statusLabel(this.statuses[0]);
    return `${this.statuses.length} statuses`;
  }
}
