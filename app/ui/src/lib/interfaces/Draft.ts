import type { AttachedFile } from './AttachedFile.ts';
import type { MessagePicks } from './MessagePicks.ts';

// What's in a chat's text box: what you're writing, the files attached to it, the
// permission mode picked, and the model and effort level picked (pick; see TextBox and
// MessagePicks).
export interface Draft extends MessagePicks {
  text: string;
  files: AttachedFile[];
}
