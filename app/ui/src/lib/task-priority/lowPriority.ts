import { TaskPriority } from './taskPriority.ts';

// A task that matters less than most.
export class LowPriority extends TaskPriority {
  readonly text = 'low';
  readonly label = 'Low';
}
