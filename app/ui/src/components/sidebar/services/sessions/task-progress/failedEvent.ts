import type { Task } from '../../../../../lib/bridge.ts';
import { TaskEvent } from './taskEvent.ts';

// The session's work ended in an error.
export class FailedEvent extends TaskEvent {
  protected readonly moves = new Map<Task['status'], Task['status']>([
    ['doing', 'blocked'],
    ['input', 'blocked'],
  ]);
}
