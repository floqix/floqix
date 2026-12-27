import type { SavedTabState } from './SavedTabState.ts';
import type { TabLabel } from './TabLabel.ts';
import type { TabLastMessage } from './TabLastMessage.ts';

// What a tab and a saved tab both have (see Tab and SavedTab): its ID and title (see
// TabLabel), what of its state is saved (see SavedTabState), renamed once you've named it
// yourself, when you last sent a message in it (lastMessageAt) and when the answer it was
// last done with came (answeredAt, both Date.now() times), the folder a fork's chat works
// in and the folders it worked in before (folder and formerFolders), the folder its project
// had when it was made, if that has changed since (projectFolder), and the ID of the task
// its session was started on (taskId).
export interface SavedTabFields extends TabLabel, TabLastMessage, SavedTabState {
  renamed?: boolean;
  lastMessageAt?: number;
  answeredAt?: number;
  folder?: string;
  formerFolders?: string[];
  projectFolder?: string;
  taskId?: number;
}
