import type { QueuedMessage } from './QueuedMessage.ts';
import type { Draft } from './Draft.ts';
import type { HeldAnswer } from './HeldAnswer.ts';

// What a chat has besides its conversation, by name (key): 'queue', its queued messages,
// 'heldAnswers', your answers to what Claude asked that wait for the session's turn to run,
// 'draft', what's in its text box, 'sidePanel', whether its side panel is open, or
// closed once you've closed it, kept from the first time it opens (see
// SidePanelOpening), and 'sidePanelTab', the side panel's tab you last opened, kept from
// the first time you change it (see ChatSidePanel). Each is kept in sessionStore.ts and
// in the page's sessionStorage, which lasts until the app closes, so it's there again
// when the chat starts over or the page reloads, but not when the app reopens: then the
// queue comes from the conversation, which it's saved with too (see Chat), and what Claude
// asked is gone with its claude. An image's thumbnail lasts only as long as the page, so
// after a reload the image shows as a file.
export interface ChatUiState {
  queue: QueuedMessage[];
  heldAnswers: HeldAnswer[];
  draft: Draft;
  sidePanel: 'open' | 'closed';
  sidePanelTab: 'artifacts' | 'performance';
}
