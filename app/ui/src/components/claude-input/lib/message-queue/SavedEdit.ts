import type { SentFile } from '../../../../lib/bridge.ts';

// A queued message as you've saved your edit of it (see MessageQueue.withSavedEdit): the text
// and files the text box had.
export interface SavedEdit {
  text: string;
  files: SentFile[];
}
