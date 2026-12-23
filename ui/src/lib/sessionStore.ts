// The app's sessions as they're kept between its runs (see window.sessions in
// preload.ts, and sessionStore.main.ts beside this file): the list of tabs, and each
// tab's conversation with its claude session, so the chats are there again, as they
// were, when the app reopens.
//
// Each tab's conversation is also kept here, as it is now, for a chat that starts over
// while the app runs, such as when a change to its code is hot-loaded under npm run dev
// (see scripts/dev.ts): it takes up its conversation where it was (see keptChat), rather
// than as the app opened. So is what each chat has that isn't saved, its queued messages
// and what's in its text box (see kept and keep). The tabs need no such keeping, as the
// page keeps them in one Sessions all along (see
// src/components/sidebar/services/sessions/sessions.ts).
//
// One SessionStore keeps them for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads, reads the sessions with
// it (load) and provides it (SessionStore.Context), and a component gets it with
// SessionStore.useSessionStore. It's named for what it is, as SavedSessions is the type
// of what it reads.
import { createContext, useContext } from 'react';
import type { Chat, ChatMessage, SavedChat, SavedSessions } from '@/lib/bridge';
import type { OpenTabs } from './interfaces/OpenTabs';
import type { ChatUiState } from './interfaces/ChatUiState';

export class SessionStore {
  // What each chat keeps besides its conversation (see ChatUiState), by its name in
  // sessionStorage (see storageName).
  private static readonly KEPT_KEYS: (keyof ChatUiState)[] = ['queue', 'draft', 'sidePanel', 'sidePanelTab'];

  // Hands the one SessionStore down from renderer.tsx to every part of the page. It holds
  // null outside it, where there's none.
  static readonly Context = createContext<SessionStore | null>(null);

  // Each tab's conversation as its chat last saved it, by the tab's number.
  private readonly chatsNow = new Map<number, Chat>();
  // What each chat keeps besides its conversation, as kept here while the page is open.
  private readonly keptNow = new Map<string, unknown>();

  // The SessionStore that renderer.tsx made, for a part of the page that saves the
  // sessions or takes them up.
  static useSessionStore(): SessionStore {
    const store = useContext(SessionStore.Context);
    if (!store) throw new Error('useSessionStore found no SessionStore.Context above it (see renderer.tsx).');
    return store;
  }

  // A saved conversation's messages (chat, as saveChat kept it; none when undefined), as
  // its chat opens with them: marked restored, so they're drawn in place rather than
  // animated in. A conversation that was cut short (see load) gets a note under its last
  // message that says so.
  static restoredMessages(chat: SavedChat | undefined): ChatMessage[] {
    const messages = (chat?.messages ?? []).map((message) => ({ ...message, restored: true }));
    if (chat?.cutShort) {
      messages.push({ role: 'error', text: 'The app was closed before Claude answered.', restored: true });
    }
    return messages;
  }

  // The sessions as they were last saved: { tabs, selectedId, nextId, projects,
  // nextProjectId, hosts, nextHostId, chats }, chats being each tab's conversation by the
  // tab's number; undefined when none are saved yet or they can't be read. A conversation
  // that ends with a message you sent is marked cutShort when no claude run is working on
  // it, as when the app closed before the answer came, which stopped claude. When the
  // page reloads while the app runs, a run may still be working on it (see
  // window.claude.runningTabs), and the chat takes it up. A main process that can't say
  // which, such as one started before this page's code was written, runs none.
  async load(): Promise<SavedSessions | undefined> {
    try {
      const [saved, running] = await Promise.all([window.sessions.load(), window.claude.runningTabs().catch((): number[] => [])]);
      for (const [id, chat] of Object.entries(saved?.chats ?? {})) {
        if (chat) chat.cutShort = chat.messages?.at(-1)?.role === 'user' && !running.includes(Number(id));
      }
      return saved;
    } catch {
      return undefined;
    }
  }

  // Saves the tabs, the projects, the hosts and the tasks, as Sessions keeps them, with the
  // number of the tab selected (selectedId) and the numbers the next new tab, project, host
  // and task get (nextId, nextProjectId, nextHostId, nextTaskId). Whether a tab's agent is
  // working, or asking you to allow something, isn't saved: none is when the app opens.
  saveTabs({ tabs, selectedId, nextId, projects, nextProjectId, hosts, nextHostId, tasks, nextTaskId }: OpenTabs) {
    const kept = tabs.map(({ working: _working, asking: _asking, ...tab }) => tab);
    window.sessions
      .saveTabs({ tabs: kept, selectedId, nextId, projects, nextProjectId, hosts, nextHostId, tasks, nextTaskId })
      .catch(SessionStore.reportFailure);
  }

  // Saves the conversation of the tab numbered id, as ClaudeInput reports it: { messages,
  // sessionId, context }. An image's picture isn't saved, as it lasts only as long as the
  // page; the image shows as a file instead.
  saveChat(id: number, chat: Chat) {
    this.chatsNow.set(id, chat);
    const messages = chat.messages.map((message) =>
      message.files ? { ...message, files: message.files.map(({ preview: _, ...file }) => file) } : message,
    );
    window.sessions.saveChat(id, { ...chat, messages }).catch(SessionStore.reportFailure);
  }

  // The conversation of the tab numbered id as its chat last saved it while the page has
  // been open, in the form saveChat takes, or undefined before it first has.
  keptChat(id: number) {
    return this.chatsNow.get(id);
  }

  // Forgets the conversation of the tab numbered id, and all else kept of its chat, once
  // the tab is deleted.
  deleteChat(id: number) {
    this.chatsNow.delete(id);
    for (const key of SessionStore.KEPT_KEYS) this.forget(id, key);
    window.sessions.deleteChat(id).catch(SessionStore.reportFailure);
  }

  // What the chat of the tab numbered id has kept under key, or undefined. What
  // sessionStorage holds is what keep put there.
  kept<K extends keyof ChatUiState>(id: number, key: K): ChatUiState[K] | undefined {
    const name = SessionStore.storageName(id, key);
    if (this.keptNow.has(name)) return this.keptNow.get(name) as ChatUiState[K];
    try {
      return JSON.parse(sessionStorage.getItem(name) ?? 'null') ?? undefined;
    } catch {
      return undefined;
    }
  }

  // Keeps value under key for the chat of the tab numbered id (see the top of this file).
  keep<K extends keyof ChatUiState>(id: number, key: K, value: ChatUiState[K]) {
    const name = SessionStore.storageName(id, key);
    this.keptNow.set(name, value);
    try {
      sessionStorage.setItem(name, JSON.stringify(value, (field, each) => (field === 'preview' ? undefined : each)));
    } catch {
      // Too big for sessionStorage: it's kept here, until the page reloads.
    }
  }

  private forget(id: number, key: keyof ChatUiState) {
    const name = SessionStore.storageName(id, key);
    this.keptNow.delete(name);
    sessionStorage.removeItem(name);
  }

  private static storageName(id: number, key: keyof ChatUiState) {
    return `chat-${id}-${key}`;
  }

  private static reportFailure(error: unknown) {
    console.error("Couldn't save the sessions:", error);
  }
}
