import { TaskPriority } from './taskPriority.ts';

// A task that hasn't been given a priority.
export class NoPriority extends TaskPriority {
  readonly text = 'none';
  readonly label = 'No priority';
}
