import { TaskStatus } from './taskStatus.ts';

// A task that needs you to answer or decide something.
export class UserInputStatus extends TaskStatus {
  readonly text = 'input';
  readonly label = 'User input';
}
