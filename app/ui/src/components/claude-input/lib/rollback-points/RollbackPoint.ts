import type { ForkPoint } from '../../../../lib/bridge.ts';

// Where a chat goes back to when it's rolled back to before one of its turns: the
// messages you sent since the answer before it, and the answer, with all that came after
// (see RollbackPoints.of in rollbackPoints.ts). start is where the turn starts in the
// conversation, which keeps the messages before it; resumeAt is where claude's session
// goes on from, the end of the answer before the turn, left out when the turn was the
// conversation's first, which leaves it empty; and messageId is claude's ID for the
// message you sent that starts the turn, at which claude kept the files as they were
// before Claude changed any of them in it (see fileCheckpoints.main.ts).
export interface RollbackPoint {
  start: number;
  resumeAt?: ForkPoint;
  messageId: string;
}
