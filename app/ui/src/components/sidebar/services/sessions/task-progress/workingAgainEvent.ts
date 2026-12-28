import { BlockedStatus } from '../../../../../lib/task-status/blockedStatus.ts';
import { InProgressStatus } from '../../../../../lib/task-status/inProgressStatus.ts';
import { UserInputStatus } from '../../../../../lib/task-status/userInputStatus.ts';
import type { TaskStatus } from '../../../../../lib/task-status/taskStatus.ts';
import { TaskEvent } from './taskEvent.ts';

// The session is at work again after an error had stopped it (see FailedEvent), as when
// Claude goes on by itself once a command it left running in the background ends.
export class WorkingAgainEvent extends TaskEvent {
  protected readonly moves: [from: TaskStatus, to: TaskStatus][] = [
    [new BlockedStatus(), new InProgressStatus()],
    [new UserInputStatus(), new InProgressStatus()],
  ];
}
