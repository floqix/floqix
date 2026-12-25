// Runs in the main process (see the top of main.ts): the files that keep the page's
// sessions between the app's runs, which sessionStore.ts beside this file reads and
// writes through window.sessions (see preload.ts). The class is named SessionStore, as
// SavedSessions is the type of what it keeps (see src/lib/bridge.ts).
import fs from 'node:fs';
import path from 'node:path';
import { app, BrowserWindow } from 'electron';
import type { Chat, SavedChat, SavedSessions, SavedTabs, Task } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { JsonFile } from '../../lib/jsonFile.main.ts';

export class SessionStore {
  // What else in the main process needs to know once a tab's conversation is saved or
  // deleted, such as the claude runs, which keep each answer until it's saved (see
  // ClaudeInput.main.ts): each listener is called with the tab's ID, and for a save
  // with the conversation as saved.
  private static readonly savedListeners: ((id: number, chat: Chat) => void)[] = [];
  private static readonly deletedListeners: ((id: number) => void)[] = [];
  // And what needs to know the tabs, the projects and the hosts each time the page reads
  // or saves them, such as the connections to the hosts (see HostConnections).
  private static readonly tabsListeners: ((tabs: unknown) => void)[] = [];
  // And what goes by the saved sessions only as the page opens with them, such as the images
  // of tasks deleted since (see TaskEditor.main.ts).
  private static readonly loadListeners: ((saved: SavedTabs | undefined) => void)[] = [];

  // Answers the page from the moment main.ts imports this file.
  static {
    // The sessions as they were last saved: { tabs, selectedId, nextId, chats }, chats
    // being each tab's conversation by its ID; undefined when none are saved yet.
    Bridge.handle('sessions:load', () => {
      const saved = SessionStore.savedTabs();
      for (const listener of SessionStore.tabsListeners) listener(saved);
      for (const listener of SessionStore.loadListeners) listener(saved);
      if (!Array.isArray(saved?.tabs)) return undefined;
      const chats: SavedSessions['chats'] = {};
      for (const tab of saved.tabs) {
        // What the file holds is what the page saved there (see sessions:save-chat).
        if (SessionStore.isTabId(tab?.id)) chats[tab.id] = JsonFile.read(SessionStore.chatFile(tab.id)) as SavedChat | undefined;
      }
      return { ...saved, chats };
    });
    Bridge.handle('sessions:save-tabs', (_event, tabs) => {
      JsonFile.write(SessionStore.tabsFile(), tabs);
      for (const listener of SessionStore.tabsListeners) listener(tabs);
    });
    Bridge.handle('sessions:save-chat', (_event, id, chat) => {
      if (!SessionStore.isTabId(id)) return;
      JsonFile.write(SessionStore.chatFile(id), chat);
      for (const listener of SessionStore.savedListeners) listener(id, chat);
    });
    Bridge.handle('sessions:delete-chat', (_event, id) => {
      if (!SessionStore.isTabId(id)) return;
      fs.rmSync(SessionStore.chatFile(id), { force: true });
      for (const listener of SessionStore.deletedListeners) listener(id);
    });
  }

  // A tab's ID, as the page gives it, which also names its conversation's file.
  static isTabId(id: unknown): id is number {
    return typeof id === 'number' && Number.isSafeInteger(id) && id > 0;
  }

  // The tabs, the projects, the hosts and the tasks as they're saved, or undefined when none
  // are yet. The page writes all of it (see SessionStore.saveTabs in sessionStore.ts), but
  // for the status of a task that Claude has just set (see setTaskStatus).
  static savedTabs() {
    // What the file holds is what the page saved there, and setTaskStatus.
    return JsonFile.read(SessionStore.tabsFile()) as SavedTabs | undefined;
  }

  // Sets the status of the task whose ID is taskId, as Claude does (see SetTaskStatusTool
  // in app-mcp-server/): in the saved tasks, so a page that's reloading meanwhile opens
  // with it, and in the page, which shows it, and saves it with the rest from then on.
  static setTaskStatus(taskId: number, status: Task['status']) {
    const saved = SessionStore.savedTabs();
    if (!saved?.tasks) return;
    JsonFile.write(SessionStore.tabsFile(), { ...saved, tasks: saved.tasks.map((task) => (task.id === taskId ? { ...task, status } : task)) });
    for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'sessions:task-status', taskId, status);
  }

  // Calls listener with the tab's ID and its conversation each time a tab's
  // conversation is saved (see savedListeners).
  static onChatSaved(listener: (id: number, chat: Chat) => void) {
    SessionStore.savedListeners.push(listener);
  }

  // Calls listener with the tab's ID each time a tab's conversation is deleted.
  static onChatDeleted(listener: (id: number) => void) {
    SessionStore.deletedListeners.push(listener);
  }

  // Calls listener with the tabs, the projects and the hosts each time the page reads them,
  // as it starts, and each time it saves them, as they change (see SavedTabs in bridge.ts),
  // or with undefined when none are saved yet. They're as the page saved them, so the
  // listener checks what it takes from them.
  static onTabs(listener: (tabs: unknown) => void) {
    SessionStore.tabsListeners.push(listener);
  }

  // Calls listener with the saved sessions each time the page reads them, as it opens, or
  // with undefined when none are saved yet.
  static onLoad(listener: (saved: SavedTabs | undefined) => void) {
    SessionStore.loadListeners.push(listener);
  }

  // The page's sessions, kept in the app's data folder so they're there again when the app
  // starts: tabs.json (tabsFile) and a file for each tab's conversation (chatFile). The
  // page writes each as it changes and reads them all as it starts (see window.sessions
  // in preload.ts).
  private static folder() {
    return path.join(app.getPath('userData'), 'sessions');
  }

  // The file with the list of tabs, and which is selected.
  private static tabsFile() {
    return path.join(SessionStore.folder(), 'tabs.json');
  }

  // The file with the conversation of the tab with the ID id, which it's named for, such
  // as 3.json.
  private static chatFile(id: number) {
    return path.join(SessionStore.folder(), `${id}.json`);
  }
}
