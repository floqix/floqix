import type { Task } from '../../../../../lib/bridge.ts';
import { TaskEvent } from './taskEvent.ts';

// The session waits on you to allow something or to answer its questions.
export class AskingEvent extends TaskEvent {
  protected readonly moves = new Map<Task['status'], Task['status']>([['doing', 'input']]);
}
