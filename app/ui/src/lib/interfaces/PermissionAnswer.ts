import type { RequestAnswer } from './RequestAnswer.ts';

// Your answer (decision) to the request with claude's ID requestId, in the run with the
// ID runId: allow it this once ('allow'), allow it and the same again for the rest of the
// session ('allow-session', see sessionAllowLabel), allow it and what it offers to allow from
// now on ('allow-always', see alwaysAllowLabel), or deny it ('deny'), which stops Claude, as No
// does in Claude Code.
export interface PermissionAnswer extends RequestAnswer {
  decision: string;
}
