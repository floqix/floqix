// How a subagent or command of an earlier answer is doing in the background.
import type { BackgroundRunEvent, RunEvent } from '@/lib/bridge';
import { RunEventHandler } from '../runEventHandler';

export class BackgroundRunEventHandler extends RunEventHandler<BackgroundRunEvent> {
  isMatch(given: RunEvent): given is BackgroundRunEvent {
    return given.type === 'background';
  }

  handle(given: BackgroundRunEvent) {
    this.chat.updateBackgroundCall(given.call);
  }
}
