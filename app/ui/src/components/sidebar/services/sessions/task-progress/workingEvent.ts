import { InProgressStatus } from '../../../../../lib/task-status/inProgressStatus.ts';
import { UserInputStatus } from '../../../../../lib/task-status/userInputStatus.ts';
import type { TaskStatus } from '../../../../../lib/task-status/taskStatus.ts';
import { TaskEvent } from './taskEvent.ts';

// The session is at work, as once you've answered what it asked, or as it goes on by itself.
export class WorkingEvent extends TaskEvent {
  protected readonly moves: [from: TaskStatus, to: TaskStatus][] = [[new UserInputStatus(), new InProgressStatus()]];
}
