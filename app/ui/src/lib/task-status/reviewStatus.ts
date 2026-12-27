import { TaskStatus } from './taskStatus.ts';

// A task whose work is finished, and waits for you to look it over.
export class ReviewStatus extends TaskStatus {
  readonly text = 'review';
  readonly label = 'Review';
}
