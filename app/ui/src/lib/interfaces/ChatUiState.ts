import type { AskedChange } from './AskedChange.ts';
import type { QueuedMessage } from './QueuedMessage.ts';
import type { Draft } from './Draft.ts';
import type { HeldAnswer } from './HeldAnswer.ts';
import type { KeptSidePanel } from './KeptSidePanel.ts';
import type { UpcomingRun } from './UpcomingRun.ts';

// What a chat has besides its conversation, by name (key): 'queue', its queued messages,
// 'taskRun', the run that's to pick up the session's task, from when its message comes in line
// until Claude begins on it, 'heldAnswers', your answers to what Claude asked that wait for the
// session's turn to run, 'latestChange', the change to a file that Claude last asked you to
// allow, with what came of it (see LatestChange), 'draft', what's in its text box, and
// 'sidePanel' and 'sidePanelTab', whether its side panel is open beside it ('open' or
// 'closed'), and the tab that's on there ('changes', 'artifacts' or 'performance'; see
// SidePanelState). Each is kept in chatUiStates.ts and in the page's sessionStorage, which lasts
// until the app closes, so it's there again when the chat starts over or the page reloads, but
// not when the app reopens: then the queue comes from the conversation, which it's saved with
// too (see Chat), and what Claude asked is gone with its claude. An image's thumbnail lasts only
// as long as the page, so after a reload the image shows as a file. A model or effort level left
// to Claude Code's settings was kept as null before it was left out (see ModelPick), which
// SavedModelPick.of reads back as missing.
export interface ChatUiState extends KeptSidePanel {
  queue: QueuedMessage[];
  taskRun: UpcomingRun;
  heldAnswers: HeldAnswer[];
  latestChange: AskedChange;
  draft: Draft;
}
