import type { Task } from '../../../../lib/bridge.ts';
import { TaskPriorities } from '../../../../lib/task-priority/taskPriorities.ts';
import { TaskColumn } from '../taskColumn.ts';

// The column of the tasks' priorities, which sorts them as the priority menu lists them,
// from the most urgent down.
export class PriorityColumn extends TaskColumn {
  readonly key = 'priority';
  readonly label = 'Priority';

  compare(a: Task, b: Task) {
    return PriorityColumn.place(a) - PriorityColumn.place(b);
  }

  private static place(task: Task) {
    return TaskPriorities.ALL.indexOf(TaskPriorities.of(task.priority));
  }
}
