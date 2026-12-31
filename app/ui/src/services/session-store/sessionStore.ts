// The app's sessions as they're kept between its runs (see window.sessions in
// preload.ts, and sessionStore.main.ts beside this file): the list of tabs, and each
// tab's conversation with its claude session, so the chats are there again, as they
// were, when the app reopens.
//
// Each tab's conversation is also kept here, as it is now, for a chat that starts over
// while the app runs, such as when a change to its code is hot-reloaded under npm run dev
// (see scripts/dev.ts): it takes up its conversation where it was (see keptChat), rather
// than as the app opened. So is what else each chat has, such as its queued messages,
// which are saved with its conversation too, and what's in its text box (see kept and
// keep). The tabs need no such keeping, as the page keeps them in one Sessions all along
// (see src/components/sidebar/services/sessions/sessions.ts).
//
// One SessionStore keeps them for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads, reads the sessions with
// it (load) and provides it (SessionStore.Context), and a component gets it with
// SessionStore.useSessionStore. It's named for what it is, as SavedSessions is the type
// of what it reads.
import { useContext } from 'react';
import type { Chat, ProjectAccess, Task, TaskContents } from '@/lib/bridge';
import type { OpenTabs } from '../../lib/interfaces/OpenTabs';
import type { ChatUiState } from '../../lib/interfaces/ChatUiState';
import type { SessionWait } from '../../lib/interfaces/SessionWait';
import { RestoredChats } from '../../lib/restoredChats';
import { ChatUiStates } from './chatUiStates';
import { ServiceContext } from '@/lib/serviceContext';

export class SessionStore {
  // Hands the one SessionStore down from renderer.tsx to every part of the page. It holds
  // nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<SessionStore>();

  // Each tab's conversation as its chat last saved it, by the tab's ID.
  private readonly chatsNow = new Map<number, Chat>();
  // What each chat keeps besides its conversation.
  private readonly uiStates = new ChatUiStates();
  // The number of the last change of Claude's tools that the page has taken in, which goes
  // with each save, so that the main process knows which changes the save has (see
  // PendingChanges in pendingChanges.main.ts).
  private lastTaken = 0;

  // The SessionStore that renderer.tsx made, for a part of the page that saves the
  // sessions or takes them up.
  static useSessionStore(): SessionStore {
    const store = useContext(SessionStore.Context);
    if (!store) throw new Error('useSessionStore found no SessionStore.Context above it (see renderer.tsx).');
    return store;
  }

  // The sessions as they were last saved: { tabs, selectedId, nextId, projects,
  // nextProjectId, hosts, nextHostId, chats }, chats being each tab's conversation by the
  // tab's ID, each as its chat opens with it, marked when the app was closed on Claude's
  // work in it (see RestoredChats.opened); undefined when none are saved yet or they
  // can't be read. When the page reloads while the app runs, Claude may still be at work
  // on a chat, which the main process says (see window.claude.runningTabs), and the chat
  // takes it up. A main process that can't say which, such as one started before this
  // page's code was written, runs none.
  async load() {
    try {
      const [{ saved }, running] = await Promise.all([window.sessions.load(), window.claude.runningTabs().catch((): number[] => [])]);
      const chats = saved?.chats ?? {};
      for (const [id, chat] of Object.entries(chats)) {
        if (chat) chats[Number(id)] = RestoredChats.opened(chat, running.includes(Number(id)));
      }
      return saved;
    } catch {
      return undefined;
    }
  }

  // Saves the tabs, the projects, the hosts and the tasks, as Sessions keeps them, with the
  // ID of the tab selected (selectedId), the IDs the next new tab, project, host and task
  // get (nextId, nextProjectId, nextHostId, nextTaskId), the task you're writing
  // (taskDraft), and which projects' sessions you've let read those in another
  // (projectAccess). Whether Claude is working in a tab, has work in the background there, or
  // is asking you to allow something, isn't saved: none is when the app opens. Nor is when
  // Claude last started on a tab's task, which its row lights up for at that moment alone.
  // That a tab's session waits its turn to run is saved, as it waits again then. The main process
  // is told which sessions are at work now all the same, as only so many of a project's may be
  // (see ConcurrencyManager): one that asks you something, or waits its turn, isn't.
  saveTabs({ tabs, ...rest }: OpenTabs) {
    const kept = tabs.map(({ working: _working, hasBackgroundWork: _hasBackgroundWork, asking: _asking, taskStartedAt: _taskStartedAt, ...tab }) => tab);
    const atWork = tabs.filter((tab) => tab.working && !tab.asking && !tab.waiting).map((tab) => tab.id);
    window.sessions.saveTabs({ tabs: kept, ...rest }, this.lastTaken, atWork).catch(SessionStore.reportFailure);
  }

  // Calls listener with every session that waits its turn to run, each time that changes (see
  // ConcurrencyManager). It returns a function that stops the calls.
  onWaits(listener: (waits: SessionWait[]) => void) {
    return window.sessions.onWaits(listener);
  }

  // Calls listener each time Claude changes a task, with the task's ID (taskId) and what it
  // changed of it, such as its status (changes), which the main process has saved. It returns
  // a function that stops the calls.
  onTaskChanged(listener: (taskId: number, changes: Partial<TaskContents>) => void) {
    return window.sessions.onTaskChanged((taskId, changes, number) => {
      this.lastTaken = number;
      listener(taskId, changes);
    });
  }

  // Calls listener each time Claude creates a task, with the task, which the main process has
  // saved. It returns a function that stops the calls.
  onTaskCreated(listener: (task: Task) => void) {
    return window.sessions.onTaskCreated((task, number) => {
      this.lastTaken = number;
      listener(task);
    });
  }

  // Calls listener each time Claude deletes tasks, once you've allowed it in a chat, with
  // their IDs (taskIds), which the main process has saved. It returns a function that stops
  // the calls.
  onTasksDeleted(listener: (taskIds: number[]) => void) {
    return window.sessions.onTasksDeleted((taskIds, number) => {
      this.lastTaken = number;
      listener(taskIds);
    });
  }

  // Calls listener each time you let the sessions in one project read those in another, as
  // Claude asked you to in a chat, with what you allowed (access), which the main process has
  // saved. It returns a function that stops the calls.
  onAccessAllowed(listener: (access: ProjectAccess) => void) {
    return window.sessions.onAccessAllowed((access, number) => {
      this.lastTaken = number;
      listener(access);
    });
  }

  // Saves the conversation of the tab with the ID id, as ClaudeInput reports it (see
  // Chat). An image's thumbnail isn't saved, in a message or a queued one, as it lasts
  // only as long as the page; the image shows as a file instead.
  saveChat(id: number, chat: Chat) {
    this.chatsNow.set(id, chat);
    const messages = chat.messages.map((message) =>
      message.files ? { ...message, files: message.files.map(({ preview: _, ...file }) => file) } : message,
    );
    const queue = chat.queue?.map((message) => ({ ...message, files: message.files.map(({ preview: _, ...file }) => file) }));
    window.sessions.saveChat(id, { ...chat, messages, ...(queue ? { queue } : {}) }).catch(SessionStore.reportFailure);
  }

  // The conversation of the tab with the ID id as its chat last saved it while the page
  // has been open, in the form saveChat takes, or undefined before it first has.
  keptChat(id: number) {
    return this.chatsNow.get(id);
  }

  // Forgets the conversation of the tab with the ID id, and all else kept of its chat,
  // once the tab is deleted.
  deleteChat(id: number) {
    this.chatsNow.delete(id);
    this.uiStates.delete(id);
    window.sessions.deleteChat(id).catch(SessionStore.reportFailure);
  }

  // What the chat of the tab with the ID id has kept under key, or undefined.
  kept<K extends keyof ChatUiState>(id: number, key: K) {
    return this.uiStates.get(id, key);
  }

  // Keeps value under key for the chat of the tab with the ID id (see the top of this
  // file), or nothing any more when it's left out.
  keep<K extends keyof ChatUiState>(id: number, key: K, value?: ChatUiState[K]) {
    if (value === undefined) this.uiStates.remove(id, key);
    else this.uiStates.set(id, key, value);
  }

  private static reportFailure(error: unknown) {
    console.error("Couldn't save the sessions:", error);
  }
}
