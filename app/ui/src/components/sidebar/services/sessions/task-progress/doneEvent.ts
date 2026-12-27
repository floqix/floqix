import { InProgressStatus } from '../../../../../lib/task-status/inProgressStatus.ts';
import { UserInputStatus } from '../../../../../lib/task-status/userInputStatus.ts';
import type { TaskStatus } from '../../../../../lib/task-status/taskStatus.ts';
import { TaskEvent } from './taskEvent.ts';

// The session is done, and waits for you.
export class DoneEvent extends TaskEvent {
  protected readonly moves: [from: TaskStatus, to: TaskStatus][] = [[new InProgressStatus(), new UserInputStatus()]];
}
