// What each chat keeps besides its conversation, such as its queued messages and what's in
// its text box (see ChatUiState), for a chat that starts over to take up (see the top of
// sessionStore.ts): here while the page is open, and in sessionStorage, which lasts through
// a reload of the page.
import type { ChatUiState } from '../../lib/interfaces/ChatUiState';

export class ChatUiStates {
  // Each thing that a chat keeps, by its name in sessionStorage (see storageName).
  private static readonly KEYS: (keyof ChatUiState)[] = ['queue', 'heldAnswers', 'latestChange', 'draft', 'sidePanel', 'sidePanelTab'];

  // What the chats have kept while the page has been open, by the same names.
  private readonly keptNow = new Map<string, unknown>();

  // What the chat of the tab with the ID id has kept under key, or undefined.
  get<K extends keyof ChatUiState>(id: number, key: K): ChatUiState[K] | undefined {
    const name = ChatUiStates.storageName(id, key);
    // What a name holds, here and in sessionStorage, is what set put there.
    if (this.keptNow.has(name)) return this.keptNow.get(name) as ChatUiState[K];
    try {
      return JSON.parse(sessionStorage.getItem(name) ?? 'null') ?? undefined;
    } catch {
      return undefined;
    }
  }

  // Keeps value under key for the chat of the tab with the ID id.
  set<K extends keyof ChatUiState>(id: number, key: K, value: ChatUiState[K]) {
    const name = ChatUiStates.storageName(id, key);
    this.keptNow.set(name, value);
    try {
      sessionStorage.setItem(name, JSON.stringify(value, (field, each) => (field === 'preview' ? undefined : each)));
    } catch {
      // Too big for sessionStorage: it's kept here, until the page reloads.
    }
  }

  // Forgets all that the chat of the tab with the ID id has kept.
  delete(id: number) {
    for (const key of ChatUiStates.KEYS) {
      const name = ChatUiStates.storageName(id, key);
      this.keptNow.delete(name);
      sessionStorage.removeItem(name);
    }
  }

  private static storageName(id: number, key: keyof ChatUiState) {
    return `chat-${id}-${key}`;
  }
}
