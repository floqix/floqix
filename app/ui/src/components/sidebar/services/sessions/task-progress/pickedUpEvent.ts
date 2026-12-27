import type { Task } from '../../../../../lib/bridge.ts';
import { TaskEvent } from './taskEvent.ts';

// Claude is asked to pick the task up, which leaves To do only so.
export class PickedUpEvent extends TaskEvent {
  protected readonly moves = new Map<Task['status'], Task['status']>([['todo', 'doing']]);
}
