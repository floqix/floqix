import { BlockedStatus } from '../../../../../lib/task-status/blockedStatus.ts';
import { InProgressStatus } from '../../../../../lib/task-status/inProgressStatus.ts';
import { UserInputStatus } from '../../../../../lib/task-status/userInputStatus.ts';
import type { TaskStatus } from '../../../../../lib/task-status/taskStatus.ts';
import { TaskEvent } from './taskEvent.ts';

// The session's work ended in an error.
export class FailedEvent extends TaskEvent {
  protected readonly moves: [from: TaskStatus, to: TaskStatus][] = [
    [new InProgressStatus(), new BlockedStatus()],
    [new UserInputStatus(), new BlockedStatus()],
  ];
}
