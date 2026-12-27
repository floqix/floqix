import type { SavedTabFields } from './SavedTabFields.ts';

// A tab as it's saved, without whether Claude is working or asking in it, or when it last
// started on its task (see SessionStore.saveTabs), so with what a tab has besides (see
// SavedTabFields). One saved before tabs kept unseen has seenAt instead, when you last left
// it, and the first tab of the app's first start has no projectId.
export interface SavedTab extends SavedTabFields {
  projectId?: number | null;
  seenAt?: number;
}
