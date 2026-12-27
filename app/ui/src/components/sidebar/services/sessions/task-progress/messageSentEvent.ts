import type { Task } from '../../../../../lib/bridge.ts';
import { TaskEvent } from './taskEvent.ts';

// You send the session a message, or one goes again once Claude is signed in on its host.
export class MessageSentEvent extends TaskEvent {
  protected readonly moves = new Map<Task['status'], Task['status']>([
    ['blocked', 'doing'],
    ['input', 'doing'],
    ['review', 'doing'],
  ]);
}
