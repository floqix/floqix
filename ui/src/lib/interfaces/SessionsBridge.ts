import type { SavedSessions } from './SavedSessions.ts';
import type { SavedTabs } from './SavedTabs.ts';
import type { Chat } from './Chat.ts';

// The sessions, kept in the app's data folder so they're there again after the app
// restarts (see sessionStore.main.ts).
export interface SessionsBridge {
  // The sessions as they were last saved, or undefined.
  load(): Promise<SavedSessions | undefined>;
  // Saves the list of tabs and projects.
  saveTabs(tabs: SavedTabs): Promise<void>;
  // Saves the conversation of the tab with the ID id.
  saveChat(id: number, chat: Chat): Promise<void>;
  // Removes the conversation of the tab with the ID id.
  deleteChat(id: number): Promise<void>;
}
