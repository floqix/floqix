import type { Task } from '../../../../../lib/bridge.ts';
import { TaskEvent } from './taskEvent.ts';

// The session is done, and waits for you.
export class DoneEvent extends TaskEvent {
  protected readonly moves = new Map<Task['status'], Task['status']>([['doing', 'input']]);
}
