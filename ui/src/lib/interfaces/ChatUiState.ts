import type { QueuedMessage } from './QueuedMessage.ts';
import type { Draft } from './Draft.ts';

// What a chat has besides its conversation, by name (key): 'queue', its queued messages,
// 'draft', what's in its text box, and 'sidePanel', whether its side panel is open, or
// closed once you've closed it, kept from the first time it opens (see
// SidePanelOpening). Each is kept in sessionStore.ts and in the page's sessionStorage,
// which lasts until the app closes, so it's there again when the chat starts over or the
// page reloads, but not when the app reopens: then the queue, which is also saved with
// the conversation (see Chat), goes back in the text box instead (see
// RestoredChats.opened). An image's picture lasts only as long as the page, so after a
// reload the image shows as a file.
export interface ChatUiState {
  queue: QueuedMessage[];
  draft: Draft;
  sidePanel: 'open' | 'closed';
}
