import type { Task } from '../../../../lib/bridge.ts';
import { TaskFields } from '../../../../lib/taskFields.ts';
import { StatusGroup } from '../statusGroup.ts';
import { TaskGrouping } from '../taskGrouping.ts';

// Grouping by status: a group for each status, in the order the status menu lists them.
export class StatusGrouping extends TaskGrouping {
  readonly label = 'Status';

  groups(tasks: Task[]) {
    return TaskFields.STATUSES.map(({ value }) => new StatusGroup(value, tasks.filter((task) => task.status === value))).filter((group) => group.tasks.length > 0);
  }
}
