import { TaskStatus } from './taskStatus.ts';

// A task whose work can't go on.
export class BlockedStatus extends TaskStatus {
  readonly text = 'blocked';
  readonly label = 'Blocked';
}
