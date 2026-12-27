import type { SavedChat } from './SavedChat.ts';

// Each tab's conversation as it was last saved, by the tab's ID, without a tab that has
// none saved.
export interface SavedChats {
  [tabId: number]: SavedChat;
}
