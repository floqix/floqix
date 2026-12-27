import { BlockedStatus } from '../../../../../lib/task-status/blockedStatus.ts';
import { InProgressStatus } from '../../../../../lib/task-status/inProgressStatus.ts';
import { ReviewStatus } from '../../../../../lib/task-status/reviewStatus.ts';
import { UserInputStatus } from '../../../../../lib/task-status/userInputStatus.ts';
import type { TaskStatus } from '../../../../../lib/task-status/taskStatus.ts';
import { TaskEvent } from './taskEvent.ts';

// You send the session a message, or one goes again once Claude is signed in on its host.
export class MessageSentEvent extends TaskEvent {
  protected readonly moves: [from: TaskStatus, to: TaskStatus][] = [
    [new BlockedStatus(), new InProgressStatus()],
    [new UserInputStatus(), new InProgressStatus()],
    [new ReviewStatus(), new InProgressStatus()],
  ];
}
