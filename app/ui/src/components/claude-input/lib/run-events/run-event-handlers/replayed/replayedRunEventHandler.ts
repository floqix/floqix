// All the main process had of the runs has come, as the chat started.
import type { RunEvent } from '@/lib/bridge';
import { RunEventHandler } from '../runEventHandler';

type ReplayedRunEvent = Extract<RunEvent, { type: 'replayed' }>;

export class ReplayedRunEventHandler extends RunEventHandler<ReplayedRunEvent> {
  isMatch(given: RunEvent): given is ReplayedRunEvent {
    return given.type === 'replayed';
  }

  handle() {
    this.chat.caughtUp();
  }
}
