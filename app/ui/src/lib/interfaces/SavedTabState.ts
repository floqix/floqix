import type { WaitInLine } from './WaitInLine.ts';

// What of a tab's state is saved with it (see Tab): unseen from when Claude is done in it
// while you're out of its chat until you open it, failed while its latest answer is an
// error, and waiting while its session waits its turn to run (see WaitInLine).
export interface SavedTabState {
  unseen?: boolean;
  failed?: boolean;
  waiting?: WaitInLine;
}
