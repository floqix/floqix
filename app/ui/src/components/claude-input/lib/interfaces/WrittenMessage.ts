import type { SentFile } from '../../../../lib/bridge.ts';

// A message as you wrote it: its text, and the files attached to it (see JoinedMessages).
export interface WrittenMessage {
  text: string;
  files?: SentFile[];
}
