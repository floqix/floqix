import type { PermissionDecision } from '../bridge.ts';

// Your answer (decision) to the request with claude's ID requestId, in the run with the
// ID runId.
export interface PermissionAnswer {
  runId: string;
  requestId: string;
  decision: PermissionDecision;
}
