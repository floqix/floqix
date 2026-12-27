import { TaskStatus } from './taskStatus.ts';

// A task that hasn't been given a status yet.
export class NoStatus extends TaskStatus {
  readonly text = 'none';
  readonly label = 'No status';
}
