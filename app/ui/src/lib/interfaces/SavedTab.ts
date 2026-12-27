import type { SavedTabState } from './SavedTabState.ts';
import type { TabLabel } from './TabLabel.ts';
import type { TabLastMessage } from './TabLastMessage.ts';

// A tab as it's saved, without whether Claude is working or asking in it, or when it last
// started on its task (see SessionStore.saveTabs, and Tab, which has what each field is):
// its ID and title (see TabLabel), when you last sent a message in it (see TabLastMessage),
// what of its state is saved (see SavedTabState), and the rest that's saved of it. One saved
// before tabs kept unseen has seenAt instead, when you last left it, which the app reads as
// it opens and then leaves out (see OpeningSessions), and the first tab of the app's first
// start has no projectId.
export interface SavedTab extends TabLabel, TabLastMessage, SavedTabState {
  projectId?: number;
  renamed?: boolean;
  answeredAt?: number;
  folder?: string;
  formerFolders?: string[];
  projectFolder?: string;
  taskId?: number;
  seenAt?: number;
}
