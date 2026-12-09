import type { SavedTabs } from './SavedTabs.ts';
import type { SavedChat } from './SavedChat.ts';

// The sessions as they were last saved: the tabs and projects, and each tab's
// conversation by the tab's number.
export interface SavedSessions extends SavedTabs {
  chats: Record<number, SavedChat | undefined>;
}
