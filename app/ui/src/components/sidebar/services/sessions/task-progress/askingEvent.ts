import { InProgressStatus } from '../../../../../lib/task-status/inProgressStatus.ts';
import { UserInputStatus } from '../../../../../lib/task-status/userInputStatus.ts';
import type { TaskStatus } from '../../../../../lib/task-status/taskStatus.ts';
import { TaskEvent } from './taskEvent.ts';

// The session waits on you to allow something or to answer its questions.
export class AskingEvent extends TaskEvent {
  protected readonly moves: [from: TaskStatus, to: TaskStatus][] = [[new InProgressStatus(), new UserInputStatus()]];
}
