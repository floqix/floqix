import type { HangFrame } from './HangFrame.ts';
import type { HangPress } from './HangPress.ts';
import type { ShownPage } from './ShownPage.ts';

// A hang of the page, as the page has the main process log it (see PageHangLog and HangLog):
// - kind: 'click' or 'key', for one that took long to show, or 'frame', for a long frame that
//   none waited for.
// - startedAt: when it started, a Date.now() time, and ms: how long it took. For a click or a key,
//   that's in three parts (see Interaction), the rest left out for a frame.
// - others: how many other slow clicks and keys waited for the same frames.
// - press: the last press before it, or the one that it's of, left out when there was none.
// - shown: what the panel showed once it was over, left out until the sessions are read.
// - elements: how many DOM elements the page had, those of the chats that are hidden included.
// - frames: its long frames, at most the 10 longest, each with at most the 10 longest runs of code
//   in it.
export interface PageHangReport {
  kind: string;
  startedAt: number;
  ms: number;
  inputDelay?: number;
  processingDuration?: number;
  presentationDelay?: number;
  others: number;
  press?: HangPress;
  shown?: ShownPage;
  elements: number;
  frames: HangFrame[];
}
