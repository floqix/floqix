import type { SentFile } from '../../../../lib/bridge.ts';

// What you sent, back in the text box once you've stopped the session before it went (see
// takeBack in textBoxContents.ts): its text, its files, and an ID of its own (id), so the
// box takes each back only once.
export interface TakenBackMessage {
  id: number;
  text: string;
  files: SentFile[];
}
