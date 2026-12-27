import type { SentFile } from './SentFile.ts';

// What a message you sent has before the conversation keeps it as one of its messages (see
// UserMessage): its text, when you sent it (at, a Date.now() time), and the files attached
// to it, if any. The conversation shows one as it waits for the session's turn to run (see
// withWaiting in Conversation).
export interface UserMessageContent {
  text: string;
  at: number;
  files?: SentFile[];
}
