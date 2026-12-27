import type { SentFile } from '../../../../lib/bridge.ts';

// A message you sent that waits for the session's turn to run (see withWaiting in
// conversation.ts): its text, the files attached to it, and when you sent it (at, a
// Date.now() time).
export interface WaitingMessage {
  text: string;
  files?: SentFile[];
  at: number;
}
