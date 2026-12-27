import type { AttachedFile } from './AttachedFile.ts';
import type { MessagePicks } from './MessagePicks.ts';

// What's in a chat's text box: what you're writing, the files attached to it, and the
// permission mode, model and effort level picked (see MessagePicks and TextBox).
export interface Draft extends MessagePicks {
  text: string;
  files: AttachedFile[];
}
