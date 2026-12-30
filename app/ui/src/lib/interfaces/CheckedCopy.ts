// How a project's copy of something you've added to Claude is, as the main process tells the
// Skills page (see ProjectFloqixFolder.check): the ID of what it's a copy of (see
// CustomizationIds); how it is (state), as the text of a CopyState (see skills-page/lib/copy-state/);
// when it was last synced, a Date.now() time, where Floqix knows (syncedAt); and why it couldn't be
// synced, or copied at all, in a sentence, where it couldn't (problem).
export interface CheckedCopy {
  id: string;
  state: string;
  syncedAt?: number;
  problem?: string;
}
