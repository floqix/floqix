import type { SentFile } from './SentFile.ts';

// A file attached in a text box (see TextBox): as a message carries it, with the box's
// own ID for it, and queued when it's a queued message's, which the box is editing, so
// taking it off mustn't throw its thumbnail away.
export interface AttachedFile extends SentFile {
  id: string;
  queued?: boolean;
}
