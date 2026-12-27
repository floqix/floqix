import { TaskPriority } from './taskPriority.ts';

// A task that matters as much as most.
export class MediumPriority extends TaskPriority {
  readonly text = 'medium';
  readonly label = 'Medium';
}
