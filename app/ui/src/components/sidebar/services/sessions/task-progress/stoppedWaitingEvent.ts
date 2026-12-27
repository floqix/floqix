import type { Task } from '../../../../../lib/bridge.ts';
import { TaskEvent } from './taskEvent.ts';

// You stop the session while it waits its turn to be asked (see ConcurrencyLimit), so the
// task it would have picked up leaves To do.
export class StoppedWaitingEvent extends TaskEvent {
  protected readonly moves = new Map<Task['status'], Task['status']>([['todo', 'none']]);
}
