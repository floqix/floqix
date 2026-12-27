import { TaskStatus } from './taskStatus.ts';

// A task that Claude works on.
export class InProgressStatus extends TaskStatus {
  readonly text = 'doing';
  readonly label = 'In progress';
}
