import { TaskStatus } from './taskStatus.ts';

// A task that's done.
export class DoneStatus extends TaskStatus {
  readonly text = 'done';
  readonly label = 'Done';
}
