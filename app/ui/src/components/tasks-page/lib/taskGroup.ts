import type { Task } from '../../../lib/bridge.ts';

// Rows of the Tasks page's table that go together (tasks), dragged only among themselves:
// as it is, every row, under no heading, while Group by is None; a HeadedTaskGroup under a
// heading of its own otherwise (see TaskGrouping). key tells it from the other groups.
export class TaskGroup {
  readonly key: string;
  readonly tasks: Task[];

  constructor(key: string, tasks: Task[]) {
    this.key = key;
    this.tasks = tasks;
  }
}
