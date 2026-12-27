import { TaskPriority } from './taskPriority.ts';

// A task that matters most, to do before all others.
export class UrgentPriority extends TaskPriority {
  readonly text = 'urgent';
  readonly label = 'Urgent';
}
