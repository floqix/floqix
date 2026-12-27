import { BlockedStatus } from './blockedStatus.ts';
import { DoneStatus } from './doneStatus.ts';
import { InProgressStatus } from './inProgressStatus.ts';
import { NoStatus } from './noStatus.ts';
import { ReviewStatus } from './reviewStatus.ts';
import type { TaskStatus } from './taskStatus.ts';
import { ToDoStatus } from './toDoStatus.ts';
import { UserInputStatus } from './userInputStatus.ts';

// Every value a task's status can have (see TaskStatus), in the order its menu lists them,
// and the one a status saved or sent as text is. Node runs it too, for the main process and
// the tests, and finds our files by their paths, with .ts.
export class TaskStatuses {
  static readonly ALL: TaskStatus[] = [
    new NoStatus(),
    new ToDoStatus(),
    new InProgressStatus(),
    new BlockedStatus(),
    new UserInputStatus(),
    new ReviewStatus(),
    new DoneStatus(),
  ];

  // The status whose text is text, or No status for text that's none of theirs.
  static of(text: string) {
    return TaskStatuses.ALL.find((status) => status.text === text) ?? TaskStatuses.ALL[0];
  }
}
