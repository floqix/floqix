import type { NamedSession } from './NamedSession.ts';
import type { SavedActivity } from './SavedActivity.ts';

// A tab as it's saved, without whether Claude is working or asking in it, or when it last
// started on its task (see SessionStore.saveTabs, and Tab, which has what each field is).
// One saved before tabs kept unseen has seenAt instead, when you last left it, which the
// app reads as it opens and then leaves out (see OpeningSessions), and the first tab of the
// app's first start has no projectId.
export interface SavedTab extends NamedSession, SavedActivity {
  projectId?: number;
  renamed?: boolean;
  lastMessageAt?: number;
  answeredAt?: number;
  folder?: string;
  formerFolders?: string[];
  projectFolder?: string;
  taskId?: number;
  seenAt?: number;
}
