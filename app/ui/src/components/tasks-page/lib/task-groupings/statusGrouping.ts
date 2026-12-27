import type { Task } from '../../../../lib/bridge.ts';
import { TaskStatuses } from '../../../../lib/task-status/taskStatuses.ts';
import { StatusGroup } from '../statusGroup.ts';
import { TaskGrouping } from '../taskGrouping.ts';

// Grouping by status: a group for each status, in the order the status menu lists them.
export class StatusGrouping extends TaskGrouping {
  readonly label = 'Status';

  groups(tasks: Task[]) {
    return TaskStatuses.ALL.map((status) => new StatusGroup(status, tasks.filter((task) => task.status === status.text))).filter((group) => group.tasks.length > 0);
  }
}
