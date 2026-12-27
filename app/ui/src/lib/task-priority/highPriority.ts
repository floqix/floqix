import { TaskPriority } from './taskPriority.ts';

// A task that matters more than most.
export class HighPriority extends TaskPriority {
  readonly text = 'high';
  readonly label = 'High';
}
