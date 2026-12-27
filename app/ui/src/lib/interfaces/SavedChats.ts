import type { SavedChat } from './SavedChat.ts';

// Each tab's conversation as it was last saved (see SavedSessions), by the tab's ID, or
// undefined for a tab whose conversation wasn't saved.
export interface SavedChats {
  [tabId: number]: SavedChat | undefined;
}
