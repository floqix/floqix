// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the null that stands for nothing picked in a saved conversation's file (see
// SessionStore in sessionStore.main.ts), as NoProjectNulls has the one for no project. In the
// app, a queued message's pick leaves out the model or the effort level that it leaves to
// Claude Code's settings (see ModelPick). In the file it has null for it, which SavedModelPick
// reads back as left out.
import type { Chat } from '../../lib/bridge.ts';
import { SavedModelPick } from '../../lib/savedModelPick.ts';

export class NoPickNulls {
  // What the file holds of a conversation as it is in the app (chat): the same, with null for
  // what each queued message's pick leaves out (see SavedModelPick.withNulls).
  static putBack(chat: Chat) {
    return { ...chat, queue: chat.queue?.map((message) => ({ ...message, pick: message.pick && SavedModelPick.withNulls(message.pick) })) };
  }
}
