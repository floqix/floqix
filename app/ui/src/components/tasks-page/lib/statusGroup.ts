import type { Task } from '../../../lib/bridge.ts';
import { TaskFields } from '../../../lib/taskFields.ts';
import { HeadedTaskGroup } from './headedTaskGroup.ts';

// The rows of the tasks at one status, under its heading, as Group by Status has them.
export class StatusGroup extends HeadedTaskGroup {
  readonly status: Task['status'];

  constructor(status: Task['status'], tasks: Task[]) {
    super(status, tasks);
    this.status = status;
  }

  label() {
    return TaskFields.statusLabel(this.status);
  }
}
