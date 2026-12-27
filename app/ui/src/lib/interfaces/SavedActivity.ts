import type { WaitInLine } from './WaitInLine.ts';

// What of a session's state is saved with its tab (see SavedTab, and Tab, which has what
// each field is): whether its last answer is unseen, whether that answer is an error
// (failed), and its wait for its turn to run, while it waits (waiting).
export interface SavedActivity {
  unseen?: boolean;
  failed?: boolean;
  waiting?: WaitInLine;
}
