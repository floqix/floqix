// Runs in the main process (see the top of main.ts): gives the page that a chat is in, always the
// real one, as only the tests have a mock of it, which they make themselves.
import type { WebContents } from 'electron';
import type { ChatPage } from './chatPage.main.ts';
import { RealChatPage } from './realChatPage.main.ts';

export class ChatPageProvider {
  // The page in contents, for the chat of the tab with the ID tabId.
  static get(contents: WebContents, tabId: number): ChatPage {
    return new RealChatPage(contents, tabId);
  }
}
