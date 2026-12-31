import { NoStatus } from '../../../../../lib/task-status/noStatus.ts';
import { ToDoStatus } from '../../../../../lib/task-status/toDoStatus.ts';
import type { TaskStatus } from '../../../../../lib/task-status/taskStatus.ts';
import { TaskEvent } from './taskEvent.ts';

// You stop the session while it waits its turn to be asked (see ConcurrencyManager), so the
// task it would have picked up leaves To do.
export class StoppedWaitingEvent extends TaskEvent {
  protected readonly moves: [from: TaskStatus, to: TaskStatus][] = [[new ToDoStatus(), new NoStatus()]];
}
