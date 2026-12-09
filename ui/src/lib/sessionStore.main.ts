// Runs in the main process (see the top of main.ts): the files that keep the page's
// sessions between the app's runs, which sessionStore.ts beside this file reads and
// writes through window.sessions (see preload.ts). The class is named SessionStore, as
// SavedSessions is the type of what it keeps (see src/lib/bridge.ts).
import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import type { Chat, SavedChat, SavedSessions } from './bridge.ts';
import { Bridge } from './bridge.main.ts';

export class SessionStore {
  // What else in the main process needs to know once a tab's conversation is saved or
  // deleted, such as the claude runs, which keep each answer until it's saved (see
  // ClaudeInput.main.ts): each listener is called with the tab's number, and for a save
  // with the conversation as saved.
  private static readonly savedListeners: ((id: number, chat: Chat) => void)[] = [];
  private static readonly deletedListeners: ((id: number) => void)[] = [];

  // Answers the page from the moment main.ts imports this file.
  static {
    // The sessions as they were last saved: { tabs, selectedId, nextId, chats }, chats
    // being each tab's conversation by its number; undefined when none are saved yet.
    // They're as the page saved them, which is all that writes these files.
    Bridge.handle('sessions:load', () => {
      const saved = SessionStore.readJson(path.join(SessionStore.folder(), 'tabs.json')) as Omit<SavedSessions, 'chats'> | undefined;
      if (!Array.isArray(saved?.tabs)) return undefined;
      const chats: SavedSessions['chats'] = {};
      for (const tab of saved.tabs) {
        if (SessionStore.isTabId(tab?.id)) chats[tab.id] = SessionStore.readJson(path.join(SessionStore.folder(), `${tab.id}.json`)) as SavedChat | undefined;
      }
      return { ...saved, chats };
    });
    Bridge.handle('sessions:save-tabs', (_event, tabs) => {
      SessionStore.writeWhole(path.join(SessionStore.folder(), 'tabs.json'), JSON.stringify(tabs));
    });
    Bridge.handle('sessions:save-chat', (_event, id, chat) => {
      if (!SessionStore.isTabId(id)) return;
      SessionStore.writeWhole(path.join(SessionStore.folder(), `${id}.json`), JSON.stringify(chat));
      for (const listener of SessionStore.savedListeners) listener(id, chat);
    });
    Bridge.handle('sessions:delete-chat', (_event, id) => {
      if (!SessionStore.isTabId(id)) return;
      fs.rmSync(path.join(SessionStore.folder(), `${id}.json`), { force: true });
      for (const listener of SessionStore.deletedListeners) listener(id);
    });
  }

  // A tab's number, as the page gives it, which also names its conversation's file.
  static isTabId(id: unknown): id is number {
    return typeof id === 'number' && Number.isSafeInteger(id) && id > 0;
  }

  // Calls listener with the tab's number and its conversation each time a tab's
  // conversation is saved (see savedListeners).
  static onChatSaved(listener: (id: number, chat: Chat) => void) {
    SessionStore.savedListeners.push(listener);
  }

  // Calls listener with the tab's number each time a tab's conversation is deleted.
  static onChatDeleted(listener: (id: number) => void) {
    SessionStore.deletedListeners.push(listener);
  }

  // The page's sessions, kept in the app's data folder so they're there again when the app
  // starts: tabs.json, the list of tabs with which is selected, and a file for each tab's
  // conversation, named for the tab's number, such as 3.json. The page writes each as it
  // changes and reads them all as it starts (see window.sessions in preload.ts).
  private static folder() {
    return path.join(app.getPath('userData'), 'sessions');
  }

  // Writes text to the file whole: into a file beside it first, then over it, so the app
  // closing mid-write never leaves half a file.
  private static writeWhole(file: string, text: string) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(`${file}.tmp`, text);
    fs.renameSync(`${file}.tmp`, file);
  }

  // What a file of JSON holds, or undefined when it's missing or can't be read.
  private static readJson(file: string): unknown {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
      return undefined;
    }
  }
}
