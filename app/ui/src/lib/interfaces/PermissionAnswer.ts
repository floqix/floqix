import type { PermissionDecision } from '../bridge.ts';
import type { RequestAnswer } from './RequestAnswer.ts';

// Your answer (decision) to the request with claude's ID requestId, in the run with the
// ID runId.
export interface PermissionAnswer extends RequestAnswer {
  decision: PermissionDecision;
}
