import type { Task } from '../../../../../lib/bridge.ts';
import { TaskEvent } from './taskEvent.ts';

// The session is at work, as once you've answered what it asked, or as it goes on by itself.
export class WorkingEvent extends TaskEvent {
  protected readonly moves = new Map<Task['status'], Task['status']>([['input', 'doing']]);
}
