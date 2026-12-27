import type { PermissionRequest } from './PermissionRequest.ts';

// The event that tells the page what Claude waits on you to allow or deny in a run (see
// RunEvent): the run's ID (runId) and the requests, the oldest first.
export interface PermissionsRunEvent {
  type: 'permissions';
  runId: string;
  permissions: PermissionRequest[];
}
