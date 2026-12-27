import type { WrittenMessage } from './WrittenMessage.ts';

// A message you sent that waits for the session's turn to run (see withWaiting in
// conversation.ts), with when you sent it (at, a Date.now() time).
export interface WaitingMessage extends WrittenMessage {
  at: number;
}
