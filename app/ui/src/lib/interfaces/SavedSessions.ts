import type { SavedTabs } from './SavedTabs.ts';
import type { SavedChats } from './SavedChats.ts';

// The sessions as they were last saved: the tabs and projects, and each tab's
// conversation by the tab's ID (see SavedChats).
export interface SavedSessions extends SavedTabs {
  chats: SavedChats;
}
