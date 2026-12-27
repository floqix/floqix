import type { Task } from '../../../lib/bridge.ts';
import type { TaskStatus } from '../../../lib/task-status/taskStatus.ts';
import { HeadedTaskGroup } from './headedTaskGroup.ts';

// The rows of the tasks at one status, under its heading, as Group by Status has them.
export class StatusGroup extends HeadedTaskGroup {
  readonly status: TaskStatus;

  constructor(status: TaskStatus, tasks: Task[]) {
    super(status.text, tasks);
    this.status = status;
  }

  label() {
    return this.status.label;
  }
}
