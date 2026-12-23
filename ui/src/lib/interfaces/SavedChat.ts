import type { Chat } from './Chat.ts';

// A conversation as it was saved, as SessionStore.load reads it: marked cutShort when the
// app was closed while Claude was at work on it, as when it ends with a message you sent,
// and no claude works on it now; and queueInTextBox when the messages that waited in its
// queue go back in its text box, as the app has reopened rather than the page reloaded.
export interface SavedChat extends Chat {
  cutShort?: boolean;
  queueInTextBox?: boolean;
}
