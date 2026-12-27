import { HighPriority } from './highPriority.ts';
import { LowPriority } from './lowPriority.ts';
import { MediumPriority } from './mediumPriority.ts';
import { NoPriority } from './noPriority.ts';
import type { TaskPriority } from './taskPriority.ts';
import { UrgentPriority } from './urgentPriority.ts';

// Every value a task's priority can have (see TaskPriority), from the most urgent down, as
// its menu lists them, and the one a priority saved or sent as text is. Node runs it too, for
// the main process and the tests, and finds our files by their paths, with .ts.
export class TaskPriorities {
  static readonly ALL: TaskPriority[] = [new UrgentPriority(), new HighPriority(), new MediumPriority(), new LowPriority(), new NoPriority()];

  // The priority whose text is text, or No priority for text that's none of theirs.
  static of(text: string) {
    return TaskPriorities.ALL.find((priority) => priority.text === text) ?? TaskPriorities.ALL[TaskPriorities.ALL.length - 1];
  }
}
