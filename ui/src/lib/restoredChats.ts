// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { ChatMessage } from './bridge.ts';
import type { SavedChat } from './interfaces/SavedChat.ts';

// A saved conversation as its chat opens with it again, when the app reopens or the page
// reloads (see SessionStore.load): whether the app was closed on Claude's work in it,
// what the chat says of that, and where the messages that waited in its queue go. As the
// user asked, a session cut off for a reason you didn't mean says so, as an error, so its
// tab is marked failed, never done, and you can pick it up again.
export class RestoredChats {
  // A saved conversation (chat) as its chat opens with it: marked cutShort when the app
  // was closed while Claude was at work on it, which stopped that work, as when it ends
  // with a message you sent, or was saved with Claude at work (atWork), as on a turn
  // Claude started by itself or on work in the background; unless Claude still works on
  // it (running), as when the page reloads while the app runs, and the chat takes up what
  // Claude does. Once cut short, it's no longer at work, so it opens as it would once
  // that had stopped. Its queued messages go back in its text box (queueInTextBox) unless
  // the chat still keeps its queue (queueKept), as it does when the page reloads.
  static opened(chat: SavedChat, running: boolean, queueKept: boolean): SavedChat {
    const atWork = chat.messages?.at(-1)?.role === 'user' || chat.atWork === true;
    const cutShort = atWork && !running;
    return {
      ...chat,
      cutShort,
      queueInTextBox: !queueKept && (chat.queue?.length ?? 0) > 0,
      ...(cutShort ? { atWork: false } : {}),
    };
  }

  // A saved conversation's messages (chat, as it opens; none when undefined), as its chat
  // opens with them: marked restored, so they're drawn in place rather than animated in.
  // A conversation that was cut short (see opened) gets a note under its last message
  // that says so, an error, so its tab is marked failed: that the app was closed before
  // Claude answered the message you'd sent, or else before Claude had finished, as on
  // work in the background; and that the messages you'd queued are in the text box, when
  // they are.
  static messagesOf(chat: SavedChat | undefined): ChatMessage[] {
    const messages = (chat?.messages ?? []).map((message) => ({ ...message, restored: true }));
    if (chat?.cutShort) {
      const cutOff = messages.at(-1)?.role === 'user' ? 'The app was closed before Claude answered.' : 'The app was closed before Claude had finished.';
      const queued = chat.queueInTextBox ? " The messages you'd queued are in the text box." : '';
      messages.push({ role: 'error', text: `${cutOff}${queued}`, restored: true });
    }
    return messages;
  }
}
