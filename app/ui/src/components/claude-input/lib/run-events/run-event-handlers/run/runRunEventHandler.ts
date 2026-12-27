// A run the main process has, for the chat to take up.
import type { RunRunEvent, RunEvent } from '@/lib/bridge';
import { RunEventHandler } from '../runEventHandler';

export class RunRunEventHandler extends RunEventHandler<RunRunEvent> {
  isMatch(given: RunEvent): given is RunRunEvent {
    return given.type === 'run';
  }

  handle(given: RunRunEvent) {
    this.chat.takeUp(given);
  }
}
