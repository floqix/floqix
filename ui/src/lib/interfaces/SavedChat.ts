import type { Chat } from './Chat.ts';

// A conversation as it was saved, which SessionStore.load marks cutShort when it ends
// with a message you sent and no claude run is working on it.
export interface SavedChat extends Chat {
  cutShort?: boolean;
}
