import type { Task } from '../../../../lib/bridge.ts';
import { TaskStatuses } from '../../../../lib/task-status/taskStatuses.ts';
import { TaskColumn } from '../taskColumn.ts';

// The column of the tasks' statuses, which sorts them as the status menu lists them, from
// No status to Done.
export class StatusColumn extends TaskColumn {
  readonly key = 'status';
  readonly label = 'Status';

  compare(a: Task, b: Task) {
    return StatusColumn.place(a) - StatusColumn.place(b);
  }

  private static place(task: Task) {
    return TaskStatuses.ALL.indexOf(TaskStatuses.of(task.status));
  }
}
