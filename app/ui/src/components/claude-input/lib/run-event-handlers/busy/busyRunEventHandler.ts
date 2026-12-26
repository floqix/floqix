// Whether claude has work under way for the chat.
import type { RunEvent } from '@/lib/bridge';
import { RunEventHandler } from '../runEventHandler';

type BusyRunEvent = Extract<RunEvent, { type: 'busy' }>;

export class BusyRunEventHandler extends RunEventHandler<BusyRunEvent> {
  isMatch(given: RunEvent): given is BusyRunEvent {
    return given.type === 'busy';
  }

  handle(given: BusyRunEvent) {
    this.chat.setClaudeBusy(given.busy);
  }
}
