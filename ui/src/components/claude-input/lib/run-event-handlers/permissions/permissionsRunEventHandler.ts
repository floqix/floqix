// What Claude waits on you to allow or deny in the run working now. Those of any other run are
// passed over.
import type { RunEvent } from '@/lib/bridge';
import { RunEventHandler } from '../runEventHandler';

type PermissionsRunEvent = Extract<RunEvent, { type: 'permissions' }>;

export class PermissionsRunEventHandler extends RunEventHandler<PermissionsRunEvent> {
  isMatch(given: RunEvent): given is PermissionsRunEvent {
    return given.type === 'permissions';
  }

  handle(given: PermissionsRunEvent) {
    if (this.chat.isUnderWay(given.runId)) this.chat.askFor(given.permissions);
  }
}
