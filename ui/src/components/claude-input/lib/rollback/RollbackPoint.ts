import type { ForkPoint } from '../../../../lib/bridge.ts';

// Where a chat goes back to when it's rolled back to before one of its exchanges: the
// messages you sent since the answer before it, and the answer, with all that came after
// (see Rollback.points in rollback.ts). start is where the exchange starts in the
// conversation, which keeps the messages before it; resumeAt is where claude's session
// goes on from, the end of the answer before the exchange, or null when the exchange was
// the conversation's first, which leaves it empty; and messageId is claude's ID for the
// message you sent that starts the exchange, at which claude kept the files as they were
// before Claude changed any of them in it (see rewindFiles.main.ts).
export interface RollbackPoint {
  start: number;
  resumeAt: ForkPoint | null;
  messageId: string;
}
