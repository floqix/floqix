import type { PermissionRequest } from './PermissionRequest.ts';
import type { RunEvent } from './RunEvent.ts';

// What Claude waits on you to allow or deny in the run with the ID runId, the oldest
// first, each time that changes: as claude asks, and as each is answered, or dropped
// because claude no longer needs it, such as when you stop Claude.
export interface PermissionsRunEvent extends RunEvent {
  type: 'permissions';
  runId: string;
  permissions: PermissionRequest[];
}
