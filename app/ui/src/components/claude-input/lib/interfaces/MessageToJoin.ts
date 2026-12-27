import type { SentFile } from '../../../../lib/bridge.ts';

// A message that JoinedMessages joins with others: its text, and the files attached to it,
// if any, as a message you sent keeps them (see UserMessage).
export interface MessageToJoin {
  text: string;
  files?: SentFile[];
}
