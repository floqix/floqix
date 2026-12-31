// Runs in the main process (see the top of main.ts): the files that keep the page's
// sessions between the app's runs, which sessionStore.ts beside this file reads and
// writes through window.sessions (see preload.ts). The class is named SessionStore, as
// SavedSessions is the type of what it keeps (see src/lib/bridge.ts).
import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import type { Chat, ProjectAccess, SavedChat, SavedChats, SavedTabs, Task, TaskContents } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { JsonFile } from '../../lib/jsonFile.main.ts';
import { NoPickNulls } from './noPickNulls.main.ts';
import { NoProjectNulls } from './noProjectNulls.main.ts';
import { PendingChanges } from './pendingChanges.main.ts';
import { SavedProjectAccess } from './savedProjectAccess.main.ts';
import { SavedTasks } from './savedTasks.main.ts';

export class SessionStore {
  // What else in the main process needs to know once a tab's conversation is saved or
  // deleted, such as the claude runs, which keep each answer until it's saved (see
  // ClaudeInput.main.ts): each listener is called with the tab's ID, and for a save
  // with the conversation as saved.
  private static readonly savedListeners: ((id: number, chat: Chat) => void)[] = [];
  private static readonly deletedListeners: ((id: number) => void)[] = [];
  // And what needs to know the tabs, the projects and the hosts each time the page reads
  // or saves them, such as the connections to the hosts (see HostClients).
  private static readonly tabsListeners: ((tabs: unknown) => void)[] = [];
  // And what goes by the sessions as the page has them now, which of them are at work among it,
  // which isn't saved, such as what sets which may run (see MessageSender).
  private static readonly pageTabsListeners: ((tabs: SavedTabs, atWork: number[]) => void)[] = [];
  // And what goes by the saved sessions only as the page opens with them, such as the images
  // of tasks deleted since (see TaskEditor.main.ts).
  private static readonly loadListeners: ((saved?: SavedTabs) => void)[] = [];
  // What Claude's tools have changed that the page hasn't taken in yet (see change).
  private static readonly pendingChanges = new PendingChanges();

  // Answers the page from the moment main.ts imports this file.
  static {
    // The sessions as they were last saved: { tabs, selectedId, nextId, chats }, chats
    // being each tab's conversation by its ID; left out when none are saved yet.
    Bridge.handle('sessions:load', () => {
      const saved = SessionStore.savedTabs();
      SessionStore.pendingChanges.clear();
      for (const listener of SessionStore.tabsListeners) listener(saved);
      for (const listener of SessionStore.loadListeners) listener(saved);
      if (!Array.isArray(saved?.tabs)) return {};
      const chats: SavedChats = {};
      for (const tab of saved.tabs) {
        const chat = SessionStore.isTabId(tab?.id) ? SessionStore.savedChat(tab.id) : undefined;
        if (chat) chats[tab.id] = chat;
      }
      return { saved: { ...saved, chats } };
    });
    // The page's sessions as they are now, once it has taken in the changes of Claude's tools
    // up to the one numbered lastTaken, and the IDs of the tabs at work (atWork). What goes by
    // how they are now hears of it even when they can't be saved, such as when the disk is full.
    Bridge.handle('sessions:save-tabs', (_event, tabs, lastTaken, atWork) => {
      const saved = SessionStore.pendingChanges.madeIn(tabs, lastTaken);
      try {
        SessionStore.writeTabs(saved);
      } finally {
        for (const listener of SessionStore.pageTabsListeners) listener(saved, atWork);
      }
      for (const listener of SessionStore.tabsListeners) listener(saved);
    });
    Bridge.handle('sessions:save-chat', (_event, id, chat) => {
      if (!SessionStore.isTabId(id)) return;
      // In the form that the versions Go back installs can read too.
      JsonFile.write(SessionStore.chatFile(id), NoPickNulls.putBack(chat));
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
  // for what Claude's tools change (see change).
  static savedTabs() {
    const saved = JsonFile.read(SessionStore.tabsFile(), NoProjectNulls.reviver);
    // What the file holds is what the page saved there, with those changes.
    return saved === undefined ? undefined : (saved as SavedTabs);
  }

  // The conversation of the tab with the ID id as it was last saved, or undefined when none
  // is.
  static savedChat(id: number) {
    const read = JsonFile.read(SessionStore.chatFile(id));
    // What the file holds is what the page saved there (see sessions:save-chat).
    const saved = read === undefined ? undefined : (read as SavedChat);
    // A conversation saved before a missing session was left out has null for it, which reads
    // back as missing (see Chat).
    if (saved && typeof saved.sessionId !== 'string') delete saved.sessionId;
    return saved;
  }

  // Every task, as Claude's tools read them and change them (see AppMcpServer), for the page to
  // show.
  static savedTasks() {
    return new SavedTasks(SessionStore.savedTabs, SessionStore.changeTask, SessionStore.addTask, SessionStore.deleteTasks);
  }

  // Which projects' sessions may read those in another, as Claude's tools go by it, and add to
  // it once you allow more.
  static savedProjectAccess() {
    return new SavedProjectAccess(SessionStore.savedTabs, SessionStore.allowAccess);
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

  // Calls listener with the tabs, the projects and the hosts as the page has them, and the IDs of
  // the tabs whose sessions are at work, each time either changes.
  static onPageTabs(listener: (tabs: SavedTabs, atWork: number[]) => void) {
    SessionStore.pageTabsListeners.push(listener);
  }

  // Calls listener with the saved sessions each time the page reads them, as it opens, or
  // with undefined when none are saved yet.
  static onLoad(listener: (saved?: SavedTabs) => void) {
    SessionStore.loadListeners.push(listener);
  }

  // Changes the task whose ID is taskId, as Claude does (changes; see SetTaskStatusTool in
  // app-mcp-server/), for the page to show.
  private static changeTask(taskId: number, changes: Partial<TaskContents>) {
    const number = SessionStore.change((saved) => SavedTasks.withChanged(saved, taskId, changes));
    Bridge.sendToAll('sessions:task-changed', taskId, changes, number);
  }

  // Adds task, which Claude has just created (see CreateTaskTool there), after the others, for
  // the page to show.
  private static addTask(task: Task) {
    const number = SessionStore.change((saved) => SavedTasks.withNew(saved, task));
    Bridge.sendToAll('sessions:task-created', task, number);
  }

  // Deletes the tasks whose IDs are taskIds, as you've just allowed Claude to in a chat (see
  // DeleteTasksTool there), for the page to show without them.
  private static deleteTasks(taskIds: number[]) {
    const number = SessionStore.change((saved) => SavedTasks.without(saved, taskIds));
    Bridge.sendToAll('sessions:tasks-deleted', taskIds, number);
  }

  // Lets the sessions in one project read those in another (access), as you've just allowed in
  // a chat (see RequestAccessTool in app-mcp-server/), for the page to list in Settings.
  private static allowAccess(access: ProjectAccess) {
    const number = SessionStore.change((saved) => ({ ...saved, projectAccess: [...(saved.projectAccess ?? []), access] }));
    Bridge.sendToAll('sessions:access-allowed', access, number);
  }

  // Makes a change of Claude's tools in the saved sessions (make), and gives its number, for
  // the page to be told of it by. Claude's tools go by it at once, and so does a page that's
  // reloading meanwhile. The page takes it in once it's told, and saves it with the rest from
  // then on (see PendingChanges).
  private static change(make: (saved: SavedTabs) => SavedTabs) {
    const saved = SessionStore.savedTabs();
    if (saved) SessionStore.writeTabs(make(saved));
    return SessionStore.pendingChanges.add(make);
  }

  // Saves the tabs, the projects, the hosts and the tasks (saved), in the form that the
  // versions Go back installs can read too (see NoProjectNulls).
  private static writeTabs(saved: SavedTabs) {
    JsonFile.write(SessionStore.tabsFile(), NoProjectNulls.putBack(saved));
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
