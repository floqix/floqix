import { InProgressStatus } from '../../../../../lib/task-status/inProgressStatus.ts';
import { ToDoStatus } from '../../../../../lib/task-status/toDoStatus.ts';
import type { TaskStatus } from '../../../../../lib/task-status/taskStatus.ts';
import { TaskEvent } from './taskEvent.ts';

// Claude is asked to pick the task up, which leaves To do only so.
export class PickedUpEvent extends TaskEvent {
  protected readonly moves: [from: TaskStatus, to: TaskStatus][] = [[new ToDoStatus(), new InProgressStatus()]];
}
